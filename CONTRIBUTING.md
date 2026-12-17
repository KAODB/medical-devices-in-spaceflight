# Contributing

You do not need to write code. The most useful help is a public source that corrects a record or adds a device.

Issues are public. Leave out patient information, confidential designs and anything covered by an agreement.

## Report an error

[Open a correction](https://github.com/KAODB/medical-devices-in-spaceflight/issues/new?template=correction.yml) with:

1. The record ID, such as D-02, or the page it is on
2. The sentence that is wrong
3. A link to the source, with the page or section

## Suggest a device

[Suggest a device or procedure](https://github.com/KAODB/medical-devices-in-spaceflight/issues/new?template=missing-device.yml) with its name, the mission and at least one public source. Devices that were only planned or tested on the ground are welcome. Say which applies.

Agency reports, journal articles and mission pages carry the most weight. Manufacturer and news pages help when they are the only public record.

## Change the site

The site is static and has no build step. It needs Node.js 18 or later for the tests.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
node --test tests/review.test.js
```

Open http://127.0.0.1:8000/ to view it. With Playwright and Chrome available, `node tests/visitor-flows.cjs` checks the visitor paths against that local server.

Keep each pull request to one change. Keep record IDs as they are, because links and citations use them.

By contributing, you agree that your contribution is shared under [CC BY 4.0](LICENSE).
