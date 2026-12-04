// SPDX-License-Identifier: LicenseRef-AGPL-3.0-only-OpenSSL

#ifndef CHIAKI_JSONTRANSLATOR_H
#define CHIAKI_JSONTRANSLATOR_H

#include <QHash>
#include <QString>
#include <QTranslator>

// Translator that looks strings up by their English source text, ignoring the context.
// Translations are stored in a flat JSON object {"English": "translation"} so
// no Qt Linguist tools are needed at build time.
class JsonTranslator : public QTranslator
{
public:
	explicit JsonTranslator(QObject *parent = nullptr) : QTranslator(parent) {}

	bool load(const QString &resource_path);
	bool isEmpty() const override { return translations.isEmpty(); }
	QString translate(const char *context, const char *source_text, const char *disambiguation = nullptr, int n = -1) const override;

private:
	QHash<QString, QString> translations;
};

#endif
