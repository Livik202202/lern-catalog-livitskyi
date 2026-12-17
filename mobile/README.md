# Мій каталог навчання

Експериментальний навчальний застосунок (Expo, React Native, TypeScript).

## Встановлення

```
cd mobile
npm install
npx playwright install chromium
```

## Запуск вебверсії

```
npx expo start --web
```

Індивідуальний код студента вводиться в полі застосунку й не зберігається в Git.

## Тести

```
npx tsc --noEmit
npm run test:unit
```

E2E (потрібен код доступу, що вводиться приховано; порт 8098 вільний):

```
$codeInput = Read-Host 'Код доступу' -AsSecureString
$cred = [Net.NetworkCredential]::new('', $codeInput)
$env:CATALOG_ACCESS_CODE = $cred.Password
Remove-Variable codeInput, cred
npm run test:e2e
Remove-Item Env:CATALOG_ACCESS_CODE
```
