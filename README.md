# Lacade Apartments · v1.1.0

Apartment management system for **Block A and Block B (5 houses each)**: rent, tenants, expenses, cash and bank, with WhatsApp e-receipts and reminders. The owners' directors and the management company both work in it.

- **Dashboard**: the estate as a picture (each house coloured by its rent status), rent collected, arrears, cash at hand, mobile money, cash at bank, available cash, expenses per block, retainers held, tenant satisfaction, charts.
- **Rent till**: tap a house, type the amount (full or part payment), cash / mobile money / bank, save → e-receipt to send on WhatsApp, or download as a picture to print.
- **Retainer on the first visit**: the first payment keeps one month's rent as the retainer (refundable), the rest pays rent. Rent 100,000 and a first payment of 300,000 → 100,000 retainer + 2 months paid. The reminder goes out 3 days before those 2 months end.
- **Expense till**: Block A, Block B or Shared (split between the blocks), 12 kinds of expense, paid from cash at hand, mobile money or bank.
- **Credit & arrears**: who owes and how late (ageing), part payments, tenants paid ahead, promises to pay, statements.
- **WhatsApp reminders**: the list builds itself every day (3 days before, on the day, every 7 days while overdue). One tap opens WhatsApp with the message ready. Daily summary for each director. Notices to all tenants.
- **Cash & bank**: banking (cash or mobile money → bank, with slip number), payouts to the owners, starting balances, every money movement.
- **Block books**: each block's own owner statement per month: rent − its expenses − half of shared expenses − management fee = net to owners.
- **Feedback & complaints**: QR codes (door stickers for every house) open WhatsApp with short questions, and a feedback form for tenants (`/#feedback-form`, no login). New → being worked on → resolved. Directors are notified.
- **Import & export**: Excel template (empty or filled with everything), import with a preview. Importing the same file twice is safe.
- No extra packages: Python standard library + SQLite only.

## Run on a computer
```
python server.py            # real system   -> http://localhost:8107
python server.py --demo     # practice copy -> http://localhost:8108  (fresh example data every start)
```
Practice PINs: Director Robert **1111**, Director Aisha **2222**, Prime Estates (company) **3333**. Change them in Setup.

Phones on the same WiFi open `http://<this computer's IP>:8107/` (the server prints the address when it starts).

## Host on PythonAnywhere (so directors can use it from anywhere)
1. Upload this repository (or `git clone` it) to `/home/YOURNAME/lacade-apartments`.
2. Web tab → Add a new web app → Manual configuration → Python 3.10 or newer.
3. WSGI configuration file:
```python
import os, sys
path = '/home/YOURNAME/lacade-apartments'
if path not in sys.path:
    sys.path.insert(0, path)
os.environ['LACADE_DATA'] = '/home/YOURNAME/lacade-data'
os.environ['LACADE_DEMO'] = '0'          # '1' = practice copy
os.environ['TZ'] = 'Africa/Kampala'
from wsgi import application
```
4. Reload. Tenants' feedback form: `https://YOURNAME.pythonanywhere.com/#feedback-form`

Update after changes: `cd ~/lacade-apartments && git fetch && git reset --hard @{u}`, then **Reload** on the Web tab.
The database lives outside the code folder (`LACADE_DATA`), so updates never touch the data.

## Data and safety
- Data: `data/lacade_apartments.db` (or the `LACADE_DATA` folder). A backup copy is made every day in `data/backups` (newest 60 kept) and before any "reset".
- Logins: users pick their name and type their PIN; the server checks the PIN. 8 wrong PINs → 10 minutes wait.
- Two people can record at the same time: the server keeps both entries. If two receipts get the same number at the same moment, the later one gets the next free number.
- Nothing is ever deleted by the tills: receipts and expenses are **cancelled** (director only) and stay in the history.

## WhatsApp
Every receipt, reminder, statement and notice opens WhatsApp (wa.me) with the message written out; the person taps Send. Sending with no tap at all needs a WhatsApp Business API account (Meta) and a scheduled job; the messages and the daily list are already built for that step.

## Files
```
server.py      the server (standard library only)
wsgi.py        entry point for PythonAnywhere and other web hosts
static/        the app: index.html, app.js, app.css, qr.js (QR codes, MIT), xlsx.js (Excel in and out), img/, fonts/ (Poppins, OFL)
```
