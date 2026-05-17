# הפעלה כמנהל (Run as Administrator): מאפשרת כניסה לפורט 5000 מהרשת המקומית ב-Windows Defender Firewall
# Private + Public — רבים מגדירים Wi‑Fi כ-"Public" ואז חוק "Private בלבד" לא חל.
$ruleName = 'PetUp API TCP 5000 (inbound)'
Remove-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5000 -Profile Private, Public
Write-Host "Firewall rule (re)created: $ruleName — profiles: Private, Public"
