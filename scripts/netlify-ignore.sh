#!/bin/sh
# Netlify "ignore command": код 0 = пропустить сборку (деплой не тратится), 1 = собирать.
# Собираем только прод-ветку и только если в сообщении коммита есть [deploy].
# Превью PR и ветки не собираем вообще.

if [ "$CONTEXT" != "production" ]; then
  echo "Не прод-контекст ($CONTEXT) — сборка пропущена"
  exit 0
fi

if git log -1 --pretty=%B "$COMMIT_REF" | grep -qiF "[deploy]"; then
  echo "Найден [deploy] в коммите — собираем"
  exit 1
fi

echo "Нет [deploy] в последнем коммите — сборка пропущена"
exit 0
