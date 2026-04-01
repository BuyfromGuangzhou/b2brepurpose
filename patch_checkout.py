import re
with open('/var/www/b2brepurpose/public/app.html', 'r') as f:
    content = f.read()
content = content.replace('PLACEHOLDER_PRODUCT_ID', 'deda7fc5-17d2-4555-b5e1-ce0875bccc5d')
with open('/var/www/b2brepurpose/public/app.html', 'w') as f:
    f.write(content)
print('done')
import subprocess
result = subprocess.run(['grep', 'lemonsqueezy', '/var/www/b2brepurpose/public/app.html'], capture_output=True, text=True)
print(result.stdout[:200])
