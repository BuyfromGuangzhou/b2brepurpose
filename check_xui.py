import json
with open('/usr/local/x-ui/bin/config.json') as f:
    d = json.load(f)
print("=== INBOUNDS ===")
for i in d.get('inbounds', []):
    print(f"port={i.get('port')} protocol={i.get('protocol')} tag={i.get('tag','')} listen={i.get('listen','')}")
