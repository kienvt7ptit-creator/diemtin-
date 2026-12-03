#!/bin/bash
# Tải file Kiên chia sẻ trên Google Drive (link "Bất kỳ ai có đường liên kết"), kể cả file lớn (>25MB).
# Dùng: scripts/tai-drive.sh <link-hoặc-file-id> <file-ra>
# File lớn KHÔNG tải qua công cụ Drive MCP (trả base64 vào ngữ cảnh) → dùng lệnh này.
set -e
ID=$(echo "$1" | sed -E 's#.*/d/([^/]+).*#\1#; s#.*[?&]id=([^&]+).*#\1#')
curl -sSL -o "$2" -w "%{http_code} %{content_type} %{size_download}\n" \
  "https://drive.usercontent.google.com/download?id=$ID&export=download&confirm=t"
