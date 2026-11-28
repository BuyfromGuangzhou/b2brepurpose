curl -s https://aihubmix.com/v1/models -H "Authorization: Bearer ${AICODEWITH_API_KEY:?Set AICODEWITH_API_KEY}" | python3 -c "
import sys, json
data = json.load(sys.stdin)
models = [m['id'] for m in data.get('data', []) if 'claude' in m['id'].lower()]
for m in models[:15]:
    print(m)
"
