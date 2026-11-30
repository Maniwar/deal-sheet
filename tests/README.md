# Tests

`tests/e2e/run.sh` runs the app in a phone-sized browser against stand-ins, so nothing real is called and no
API key is needed:

| File | What it stands in for |
| --- | --- |
| `fake_api.py` | The Anthropic API: searches, opened pages, the offer and the message. Keys ending in `oldfetch`, `nofetch`, `blockfetch`, `nocg`, `noads` and `lists1` play a key with an older page reader, none, one every site turns away, a search tool that cannot be limited to a site, and a second run with changed prices. |
| `site.py` | Car listing pages: live, sold, redirected, blocked by robots.txt, another car's VIN, and so on. |
| `fake_vin.py`, `fake_skfb.py` | The VIN decoder and the 3D model search. |
| `site.py` (`/bat/...`) | Bring a Trailer: a make's page naming its model pages, a model page carrying every auction, an auction's own page. The app is pointed at it with `DEALSHEET_BAT_URL`, so no test asks the real site for anything. |
| `fake_db.py` | The garage store (the two functions of `tools/garage_store.sql`), kept in memory. Only the `shared` and `cutshort_shared` tests start the app with it. |

`garage_ui.js` is not a test: it is how the tests read the garage list, pick another car and remove one (on a
phone-sized page the bins show after Edit is tapped).
`shared.js` plays two devices with one key (the car appears on the second with no search, the newer copy
wins, a removed car stays removed, another key sees nothing, the store goes down and comes back).
`cutshort.js` starts the app so that it waits before drawing a car it has just loaded, and taps the page
meanwhile: the car must survive a run that is cut short.
`kind.js` uses keys ending `kindfew` and `kindnone`, for which a plain search returns only the model's other
kinds (automatics, an open car): the app must search again for the car's exact kind, and say what was left
out when nothing of the kind exists. `kind_test.py` checks the words the searches name for such a car.
`market.js` uses a key ending `market`: the search opens Classic.com's market page for one model year and
the model copies one row of it with no seller named, as real runs do. The app must read every row itself,
open the whole market on its own, tell an auction result from a dealer's asking price, offer a search for
each auction's own page, and take the price from that page when its link is pasted. It then pastes the page's
text as a browser copies it (the cars for sale are read, the sales arrive without a price and the app says so)
and adds a screenshot of a results page (its rows are read from the picture, in one request). Before any of
that it checks Bring a Trailer's own record: the right model page out of three generations, asked for once,
its sales on their own pages with VIN and equipment, an automatic, a coupe and a sale from years ago left out. The record
also holds a 2017 car with the right words in its title: the stand-in for Claude's second look answers no to it (and no to a
number that is not on the list, which must be ignored), and the test checks that it is left out and named in the summary.
A job that stops on an unexpected error now writes the error to the app's log (`/tmp/e2e/streamlit.log`). `rows_test.py` checks
the reading of the page (as the page reader returns it and as a search shows it) and of an auction's page.
The page layouts in these tests are the four seen on Nov 17, 2026: the live page's text (what a search
result holds), the page as a browser shows it, the text a browser copies out of it (no sold prices), and the
old copy Claude's page reader handed back on a real run. The step log says so when no row could be read off a page.

The tests (`*.js`) each print what they saw and end with an `errors:` line. `judge_test.py` and
`judge_real.py` are unit tests of how a listing page's wording is read (for sale, sold, gone).

What these tests cannot show is how the real sites and the real API behave: page formats, which sites let a
reader in, what a search returns. That is checked by running the live app with a real key, and the step log
("Every step of the last search" in The case) is written to make that check quick: it names every page
opened, how much text came back and how many cars it held.
