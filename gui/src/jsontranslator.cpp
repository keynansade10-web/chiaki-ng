// SPDX-License-Identifier: LicenseRef-AGPL-3.0-only-OpenSSL

#include <jsontranslator.h>

#include <QFile>
#include <QJsonDocument>
#include <QJsonObject>

bool JsonTranslator::load(const QString &resource_path)
{
	QFile file(resource_path);
	if(!file.open(QIODevice::ReadOnly))
		return false;
	QJsonDocument doc = QJsonDocument::fromJson(file.readAll());
	if(!doc.isObject())
		return false;
	QJsonObject obj = doc.object();
	translations.clear();
	for(auto it = obj.begin(); it != obj.end(); ++it)
		translations.insert(it.key(), it.value().toString());
	return !translations.isEmpty();
}

QString JsonTranslator::translate(const char *, const char *source_text, const char *, int) const
{
	auto it = translations.constFind(QString::fromUtf8(source_text));
	if(it == translations.constEnd() || it->isEmpty())
		return QString();
	return *it;
}
