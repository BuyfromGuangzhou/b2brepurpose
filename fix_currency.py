import urllib.request, json

TOKEN = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiI5NGQ1OWNlZi1kYmI4LTRlYTUtYjE3OC1kMjU0MGZjZDY5MTkiLCJqdGkiOiJjMTA2YjNhOTNjNjg4ZWRiZmRkZTA2NGM4N2Q4NmIwYmQ0YjBiZGJkNmY0OTIzNWU3YTUxMTEwNmE0ZjlmZmJhN2I2OGVmODlkYjM0NWVmZCIsImlhdCI6MTc3NTAyNTE4NS41NzQyNTksIm5iZiI6MTc3NTAyNTE4NS41NzQyNjIsImV4cCI6MTc5MDgxMjgwMC4wMjQ4OSwic3ViIjoiNjgxNDQzOCIsInNjb3BlcyI6W119.LRPS_Za8zPGkIN0diCk6c_hkXppFKOgeiMItFm7iZ-SLNpTnJBhYiNmqaptOqApqgfTLCyzQkgMV_V0Xu34pEUWLKyAuQSA_XNtv57Yon5rrx3W_0ru4YvY8-2psMpixMyE_Qjhj0fGc6ieNNZgnNtL0IGclOd3EFzhnlFW07SZ12cstCctoivdxdgVHkc5tziGj44_UUmrsk7JNf0bNzw9isDzzepR4TtOGg-vCI1X_TXQoQmeCRPeOaz22MyCfrY9kTRL831Vi_6VEqv3yCWmVk0izrQxXHbMHF0sNS_PW-C2f9A6b3vwKn-ZQdcoXP0HqiQCsOlp9zITYJloq-tgBy1uVIYl2qz5Ajcw6XFaUDV9queR9iJz3P5tPl2VjiCnqIJr4abZDI4nc3ts7mVt_VVZqHRm91n6Gk7JZi91C0CSdCUNleu1juWfRWsPngbvYzAn5GjYvL-vfRLoVrfeRAgAxuu2dZ0W0yo0HH1XTsegUn_gpGWeYKP4a8su6aZFZA8-jJKEifkIDztODN04XMrx1qBOvpv4f7R9EoBu84PWVWO0SUfBegokCJKQN1lcfDTDQK7nW1mIDuKoEX7pkr3BOY2hfC7N-8NIfzf1Zd0KEeIuYHMpLA1QCCxbz34dw73LdX18uNsVNr3px5aoIJ7awMOCHDOQ_Asu6iw8"

# Get variants for product 937457
req = urllib.request.Request(
    "https://api.lemonsqueezy.com/v1/variants?filter[product_id]=937457",
    headers={"Authorization": "Bearer " + TOKEN, "Accept": "application/vnd.api+json"}
)
resp = urllib.request.urlopen(req)
data = json.loads(resp.read())
print("Variants:")
for v in data.get("data", []):
    attrs = v.get("attributes", {})
    print(f"  ID={v['id']} price={attrs.get('price')} subscription={attrs.get('is_subscription')} currency={attrs.get('currency','?')}")

# Try to update store currency
print("\nTrying to update store currency to USD...")
payload = json.dumps({
    "data": {
        "type": "stores",
        "id": "332640",
        "attributes": {"currency": "USD"}
    }
}).encode()
try:
    req2 = urllib.request.Request(
        "https://api.lemonsqueezy.com/v1/stores/332640",
        data=payload,
        method="PATCH",
        headers={
            "Authorization": "Bearer " + TOKEN,
            "Accept": "application/vnd.api+json",
            "Content-Type": "application/vnd.api+json"
        }
    )
    resp2 = urllib.request.urlopen(req2)
    d2 = json.loads(resp2.read())
    print("Store updated:", d2.get("data", {}).get("attributes", {}).get("currency"))
except Exception as e:
    print("Store update error:", str(e)[:200])
