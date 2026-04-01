#!/bin/bash
for i in $(seq 1 20); do
  result=$(dig +short b2brepurpose.com @8.8.8.8)
  echo "Check $i: $result"
  if [ "$result" = "31.97.40.16" ]; then
    echo "DNS propagated!"
    exit 0
  fi
  sleep 30
done
echo "DNS not propagated after 10 minutes"
