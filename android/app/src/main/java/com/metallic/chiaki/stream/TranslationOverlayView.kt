// SPDX-License-Identifier: LicenseRef-AGPL-3.0-only-OpenSSL

package com.metallic.chiaki.stream

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import android.util.AttributeSet
import android.view.View

/** One translated piece of text, [box] is in the coordinates of the captured frame. */
data class TranslatedBlock(val box: RectF, val text: String, val centered: Boolean = false)

/**
 * Draws Hebrew translations on top of the video, each one covering the original text.
 */
class TranslationOverlayView @JvmOverloads constructor(context: Context, attrs: AttributeSet? = null): View(context, attrs)
{
	private var blocks: List<TranslatedBlock> = emptyList()
	private var frameWidth = 1
	private var frameHeight = 1

	private val backgroundPaint = Paint().apply { color = Color.argb(230, 16, 16, 16) }
	private val textPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }

	fun setBlocks(blocks: List<TranslatedBlock>, frameWidth: Int, frameHeight: Int)
	{
		this.blocks = blocks
		this.frameWidth = maxOf(frameWidth, 1)
		this.frameHeight = maxOf(frameHeight, 1)
		invalidate()
	}

	fun clear()
	{
		if(blocks.isEmpty())
			return
		blocks = emptyList()
		invalidate()
	}

	override fun onDraw(canvas: Canvas)
	{
		val sx = width.toFloat() / frameWidth
		val sy = height.toFloat() / frameHeight
		val pad = 4f * resources.displayMetrics.density
		for(block in blocks)
		{
			val rect = RectF(block.box.left * sx - pad, block.box.top * sy - pad, block.box.right * sx + pad, block.box.bottom * sy + pad)
			if(rect.width() < 8f || rect.height() < 8f)
				continue
			canvas.drawRect(rect, backgroundPaint)
			val layout = fitText(block.text, rect.width() - pad, rect.height() - pad, block.centered)
			canvas.save()
			canvas.translate(rect.left + pad / 2, rect.top + maxOf(0f, (rect.height() - layout.height) / 2f))
			layout.draw(canvas)
			canvas.restore()
		}
	}

	private fun fitText(text: String, width: Float, height: Float, centered: Boolean): StaticLayout
	{
		var size = minOf(height, 64f * resources.displayMetrics.density)
		val minSize = 10f * resources.displayMetrics.density
		var layout = build(text, width, size, centered)
		while(layout.height > height && size > minSize)
		{
			size *= 0.9f
			layout = build(text, width, size, centered)
		}
		return layout
	}

	private fun build(text: String, width: Float, size: Float, centered: Boolean): StaticLayout
	{
		textPaint.textSize = size
		return StaticLayout.Builder.obtain(text, 0, text.length, textPaint, maxOf(width.toInt(), 1))
			.setAlignment(if(centered) Layout.Alignment.ALIGN_CENTER else Layout.Alignment.ALIGN_NORMAL)
			.setTextDirection(TextDirectionHeuristics.RTL)
			.build()
	}
}
