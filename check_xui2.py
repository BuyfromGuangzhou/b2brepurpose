import json
with open('/usr/local/x-ui/bin/config.json') as f:
    d = json.load(f)
print("=== FULL INBOUNDS ===")
for i in d.get('inbounds', []):
    print(json.dumps(i, indent=2)[:2000])
    print("---")
