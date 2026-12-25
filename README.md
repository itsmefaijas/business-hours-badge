# Open Now Business Hours Badge

Show website visitors whether your shop is **open right now**: "Open now · closes 10 PM" or "Closed · opens tomorrow 9 AM". It works in your **shop's time zone**, handles **split shifts**, hours **past midnight**, **Ramadan** timings and closed days, in **English or Arabic**.

**Live builder:** https://itsmefaijas.github.io/business-hours-badge/

## Use

```html
<span class="open-badge" data-hours='{"tz":"Asia/Muscat","week":{"0":[["09:00","13:00"],["16:00","22:00"]],"5":[["16:00","23:00"]]}}'></span>
<script src="https://itsmefaijas.github.io/business-hours-badge/badge.js" defer></script>
```

- `week`: day number (0 Sunday … 6 Saturday) → list of `[opens, closes]`
- `special`: `[{"from":"2027-02-08","to":"2027-03-09","week":{…}}]` for Ramadan or seasonal hours
- `closed`: `["2027-03-10"]` for holidays
- `lang`: `"ar"` for Arabic; add `data-plain` to the span to style it yourself (the span gets `data-open="true|false"`)

No tracking, no cookies, one small script.

## Tests

```bash
node --test
```

## License

MIT © Faijas Thacharakkal
