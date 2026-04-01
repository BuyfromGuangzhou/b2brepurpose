#!/bin/bash
TOKEN="eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiI5NGQ1OWNlZi1kYmI4LTRlYTUtYjE3OC1kMjU0MGZjZDY5MTkiLCJqdGkiOiJjMTA2YjNhOTNjNjg4ZWRiZmRkZTA2NGM4N2Q4NmIwYmQ0YjBiZGJkNmY0OTIzNWU3YTUxMTEwNmE0ZjlmZmJhN2I2OGVmODlkYjM0NWVmZCIsImlhdCI6MTc3NTAyNTE4NS41NzQyNTksIm5iZiI6MTc3NTAyNTE4NS41NzQyNjIsImV4cCI6MTc5MDgxMjgwMC4wMjQ4OSwic3ViIjoiNjgxNDQzOCIsInNjb3BlcyI6W119.LRPS_Za8zPGkIN0diCk6c_hkXppFKOgeiMItFm7iZ-SLNpTnJBhYiNmqaptOqApqgfTLCyzQkgMV_V0Xu34pEUWLKyAuQSA_XNtv57Yon5rrx3W_0ru4YvY8-2psMpixMyE_Qjhj0fGc6ieNNZgnNtL0IGclOd3EFzhnlFW07SZ12cstCctoivdxdgVHkc5tziGj44_UUmrsk7JNf0bNzw9isDzzepR4TtOGg-vCI1X_TXQoQmeCRPeOaz22MyCfrY9kTRL831Vi_6VEqv3yCWmVk0izrQxXHbMHF0sNS_PW-C2f9A6b3vwKn-ZQdcoXP0HqiQCsOlp9zITYJloq-tgBy1uVIYl2qz5Ajcw6XFaUDV9queR9iJz3P5tPl2VjiCnqIJr4abZDI4nc3ts7mVt_VVZqHRm91n6Gk7JZi91C0CSdCUNleu1juWfRWsPngbvYzAn5GjYvL-vfRLoVrfeRAgAxuu2dZ0W0yo0HH1XTsegUn_gpGWeYKP4a8su6aZFZA8-jJKEifkIDztODN04XMrx1qBOvpv4f7R9EoBu84PWVWO0SUfBegokCJKQN1lcfDTDQK7nW1mIDuKoEX7pkr3BOY2hfC7N-8NIfzf1Zd0KEeIuYHMpLA1QCCxbz34dw73LdX18uNsVNr3px5aoIJ7awMOCHDOQ_Asu6iw8"
STORE_ID="332640"

echo "=== Step 1: Create Product ==="
PRODUCT=$(curl -s -X POST https://api.lemonsqueezy.com/v1/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.api+json" \
  -H "Content-Type: application/vnd.api+json" \
  -d '{
    "data": {
      "type": "products",
      "attributes": {
        "name": "B2B Repurpose Pro",
        "description": "Turn your B2B whitepapers, case studies, and blog posts into LinkedIn posts, Twitter threads, and newsletter snippets in seconds."
      },
      "relationships": {
        "store": {
          "data": {
            "type": "stores",
            "id": "332640"
          }
        }
      }
    }
  }')

echo $PRODUCT | python3 -c "import sys,json; d=json.load(sys.stdin); print('Product ID:', d['data']['id'])" 2>/dev/null
PRODUCT_ID=$(echo $PRODUCT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['id'])" 2>/dev/null)
echo "Product ID: $PRODUCT_ID"

echo ""
echo "=== Step 2: Create Variant (Price) ==="
VARIANT=$(curl -s -X POST https://api.lemonsqueezy.com/v1/variants \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.api+json" \
  -H "Content-Type: application/vnd.api+json" \
  -d "{
    \"data\": {
      \"type\": \"variants\",
      \"attributes\": {
        \"name\": \"Monthly\",
        \"price\": 1500,
        \"is_subscription\": true,
        \"interval\": \"month\",
        \"interval_count\": 1
      },
      \"relationships\": {
        \"product\": {
          \"data\": {
            \"type\": \"products\",
            \"id\": \"$PRODUCT_ID\"
          }
        }
      }
    }
  }")

echo $VARIANT | python3 -c "import sys,json; d=json.load(sys.stdin); print('Variant ID:', d['data']['id'] if 'data' in d else d)" 2>/dev/null
VARIANT_ID=$(echo $VARIANT | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['data']['id'])" 2>/dev/null)
echo "Variant ID: $VARIANT_ID"

echo ""
echo "=== Checkout Link ==="
echo "https://b2brepurpose.lemonsqueezy.com/checkout/buy/$VARIANT_ID"
