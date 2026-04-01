curl -s https://aihubmix.com/v1/models -H "Authorization: Bearer sk-VI2Nn7SDGisO9PjAA8D72c14E78d44D9B0B3D939FdAf7751" | python3 -c "
import sys, json
data = json.load(sys.stdin)
models = [m['id'] for m in data.get('data', []) if 'claude' in m['id'].lower()]
for m in models[:15]:
    print(m)
"
