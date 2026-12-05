// SPDX-License-Identifier: LicenseRef-AGPL-3.0-only-OpenSSL

package com.metallic.chiaki.stream

import android.content.Context
import android.graphics.Bitmap
import android.graphics.RectF
import android.os.Handler
import android.os.Looper
import android.view.PixelCopy
import android.view.SurfaceView
import android.widget.Toast
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import com.metallic.chiaki.R

/**
 * Periodically grabs the video frame, reads the English text on it (subtitles, menus, map labels)
 * and shows a Hebrew translation over it. Everything runs on the device.
 */
class ScreenTranslator(
	private val context: Context,
	private val surfaceView: SurfaceView,
	private val overlay: TranslationOverlayView,
	private val fullScreen: Boolean)
{
	companion object
	{
		private const val INTERVAL_MS = 1200L
		private const val MAX_FRAME_WIDTH = 960
		private const val MIN_TEXT_LENGTH = 3
		private const val MIN_CONFIDENCE = 0.75f
		private const val MIN_WORDS = 2
		// dialogue subtitles sit in the lower part of the picture
		private const val SUBTITLE_TOP = 0.60f
		private const val SUBTITLE_BOTTOM = 0.97f
		private const val CACHE_SIZE = 400
	}

	private val mainHandler = Handler(Looper.getMainLooper())
	private val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
	private val translator = Translation.getClient(
		TranslatorOptions.Builder()
			.setSourceLanguage(TranslateLanguage.ENGLISH)
			.setTargetLanguage(TranslateLanguage.HEBREW)
			.build())

	private val cache = object: LinkedHashMap<String, String>(CACHE_SIZE, 0.75f, true)
	{
		override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, String>?) = size > CACHE_SIZE
	}

	private var modelReady = false
	private var downloading = false
	private var running = false
	private var busy = false
	private var released = false
	private var bitmap: Bitmap? = null

	fun start()
	{
		if(released)
			return
		running = true
		if(modelReady)
		{
			scheduleNext(0)
			return
		}
		if(downloading)
			return
		downloading = true
		Toast.makeText(context, R.string.screen_translation_downloading, Toast.LENGTH_SHORT).show()
		translator.downloadModelIfNeeded(DownloadConditions.Builder().build())
			.addOnSuccessListener {
				downloading = false
				modelReady = true
				Toast.makeText(context, R.string.screen_translation_ready, Toast.LENGTH_SHORT).show()
				if(running)
					scheduleNext(0)
			}
			.addOnFailureListener {
				downloading = false
				Toast.makeText(context, R.string.screen_translation_failed, Toast.LENGTH_LONG).show()
			}
	}

	fun stop()
	{
		running = false
		mainHandler.removeCallbacksAndMessages(null)
		overlay.clear()
	}

	fun release()
	{
		stop()
		released = true
		recognizer.close()
		translator.close()
		bitmap = null
	}

	private fun scheduleNext(delay: Long = INTERVAL_MS)
	{
		if(!running || released)
			return
		mainHandler.postDelayed({ captureFrame() }, delay)
	}

	private fun captureFrame()
	{
		if(!running || released || busy)
			return
		val holder = surfaceView.holder
		val viewWidth = surfaceView.width
		val viewHeight = surfaceView.height
		if(!holder.surface.isValid || viewWidth <= 0 || viewHeight <= 0)
		{
			scheduleNext()
			return
		}
		val scale = minOf(1f, MAX_FRAME_WIDTH.toFloat() / viewWidth)
		val w = maxOf((viewWidth * scale).toInt(), 1)
		val h = maxOf((viewHeight * scale).toInt(), 1)
		val bmp = bitmap?.takeIf { it.width == w && it.height == h } ?: Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888).also { bitmap = it }
		busy = true
		try
		{
			PixelCopy.request(surfaceView, bmp, { result ->
				if(result == PixelCopy.SUCCESS && running && !released)
					recognize(bmp)
				else
					finishPass(null, w, h)
			}, mainHandler)
		}
		catch(e: IllegalArgumentException)
		{
			finishPass(null, w, h)
		}
	}

	private fun recognize(bmp: Bitmap)
	{
		// in subtitle mode only the lower part of the frame is read: faster, and no HUD noise
		val top = if(fullScreen) 0 else (bmp.height * SUBTITLE_TOP).toInt()
		val bottom = if(fullScreen) bmp.height else (bmp.height * SUBTITLE_BOTTOM).toInt()
		val region = if(fullScreen) bmp else Bitmap.createBitmap(bmp, 0, top, bmp.width, bottom - top)
		recognizer.process(InputImage.fromBitmap(region, 0))
			.addOnSuccessListener { text ->
				val pending = text.textBlocks.mapNotNull { block ->
					val box = block.boundingBox ?: return@mapNotNull null
					val content = block.text.replace('\n', ' ').trim()
					if(!isTranslatable(content))
						return@mapNotNull null
					// skip uncertain reads (street signs, HUD noise): they translate into nonsense
					val confidences = block.lines.map { it.confidence }
					if(confidences.isNotEmpty() && confidences.average() < MIN_CONFIDENCE)
						return@mapNotNull null
					RectF(box).apply { offset(0f, top.toFloat()) } to content
				}
				if(fullScreen)
					translateAll(pending, bmp.width, bmp.height)
				else
					translateSubtitle(pending, bmp.width, bmp.height)
			}
			.addOnFailureListener { finishPass(null, bmp.width, bmp.height) }
	}

	/** Joins everything found in the subtitle area into one line and shows it as a single bar. */
	private fun translateSubtitle(pending: List<Pair<RectF, String>>, w: Int, h: Int)
	{
		if(pending.isEmpty())
		{
			finishPass(emptyList(), w, h)
			return
		}
		val sorted = pending.sortedBy { it.first.top }
		val source = sorted.joinToString(" ") { it.second }
		val union = RectF(sorted.first().first)
		sorted.forEach { union.union(it.first) }
		// the bar is centered and wide enough to cover the original text
		val barLeft = minOf(union.left, w * 0.15f)
		val barRight = maxOf(union.right, w * 0.85f)
		val box = RectF(barLeft, union.top, barRight, union.bottom)
		val cached = cache[source]
		if(cached != null)
		{
			finishPass(listOf(TranslatedBlock(box, cached, true)), w, h)
			return
		}
		translator.translate(source)
			.addOnSuccessListener { translated ->
				cache[source] = translated
				finishPass(listOf(TranslatedBlock(box, translated, true)), w, h)
			}
			.addOnFailureListener { finishPass(null, w, h) }
	}

	private fun isTranslatable(text: String): Boolean
	{
		if(text.length < MIN_TEXT_LENGTH)
			return false
		if(text.split(Regex("\\s+")).size < MIN_WORDS)
			return false
		val letters = text.count { it.isLetter() }
		return letters >= MIN_TEXT_LENGTH && letters * 2 >= text.length
	}

	private fun translateAll(pending: List<Pair<RectF, String>>, w: Int, h: Int)
	{
		if(pending.isEmpty())
		{
			finishPass(emptyList(), w, h)
			return
		}
		val results = arrayOfNulls<TranslatedBlock>(pending.size)
		var remaining = pending.size
		fun done()
		{
			remaining--
			if(remaining == 0)
				finishPass(results.filterNotNull(), w, h)
		}
		pending.forEachIndexed { i, (box, source) ->
			val cached = cache[source]
			if(cached != null)
			{
				results[i] = TranslatedBlock(box, cached)
				done()
				return@forEachIndexed
			}
			translator.translate(source)
				.addOnSuccessListener { translated ->
					cache[source] = translated
					results[i] = TranslatedBlock(box, translated)
					done()
				}
				.addOnFailureListener { done() }
		}
	}

	private fun finishPass(blocks: List<TranslatedBlock>?, w: Int, h: Int)
	{
		busy = false
		if(!running || released)
			return
		if(blocks != null)
		{
			if(blocks.isEmpty())
				overlay.clear()
			else
				overlay.setBlocks(blocks, w, h)
		}
		scheduleNext()
	}
}
