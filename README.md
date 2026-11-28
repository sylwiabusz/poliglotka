# Poliglotka – apka do nauki języków (PWA)

Działa w Safari na iPhonie, po dodaniu do ekranu początkowego wygląda jak zwykła aplikacja i działa offline.
Bez AI, bez kont, bez reklam. Wszystkie dane zostają na urządzeniu (localStorage).

## Co jest w środku
- **Powtórki FSRS-5**: ten sam algorytm co w Anki od wersji 23.10. Fiszka wraca wtedy, gdy szansa zapamiętania spada do ok. 90% (można zmienić w ustawieniach).
- **8 rodzajów ćwiczeń**: nowe słowo, fiszka, wybór znaczenia, wybór tłumaczenia, pisanie, dyktando ze słuchu, luka w zdaniu, mówienie. Im lepiej znasz słowo, tym trudniejsze ćwiczenie.
- **Mówienie**: rozpoznawanie mowy, jeśli przeglądarka je udostępnia. W przeciwnym razie dyktujesz mikrofonem z klawiatury iPhone'a, a apka porównuje słowa.
- **Czytaj**: wklejasz tekst, dotykasz słowa i powstaje fiszka ze zdaniem z tekstu jako przykładem. Jest też czytanie na głos zdanie po zdaniu i tryb shadowing (pauza na powtórzenie).
- **Gramatyka**: 16 lekcji z ćwiczeniami (EN, DE, ES, FR, IT), wyjaśnienia po polsku.
- **Gotowe kursy**: angielski prawniczy i finansowy (55), phrasal verbs i kolokacje (30), podstawy A1 niemieckiego, hiszpańskiego, francuskiego i włoskiego (po ok. 40).
- **Dowolny język**: 38 języków na liście. Dla języków bez kursu talie budujesz samodzielnie: z tekstów, ręcznie albo przez import (średnik lub tabulator, np. eksport z Anki lub Excela).
- **Cel dzienny, seria dni i statystyki**: mapa aktywności, prognoza powtórek, stan fiszek.
- **Kopia zapasowa**: zapis i odczyt pliku JSON w Ustawieniach.

## Publikacja na GitHub Pages (za darmo)
1. Załóż konto na github.com (jeśli go nie masz).
2. Kliknij **New repository**, nazwij je np. `poliglotka` i wybierz **Public**. Darmowe Pages na koncie prywatnym wymaga publicznego repo. Kod nie zawiera Twoich danych, bo te zostają w telefonie.
3. W repo kliknij **Add file → Upload files** i przeciągnij **zawartość** folderu `poliglotka` (wszystkie pliki .html, .css, .js, .png i manifest.webmanifest; puste foldery `js` i `icons` pomiń). Kliknij **Commit changes**.
4. **Settings → Pages → Branch: main / (root) → Save**. Po 1–2 minutach apka będzie pod adresem `https://<twoj-login>.github.io/poliglotka/`.

## Instalacja na iPhonie
1. Otwórz ten adres w **Safari**.
2. Stuknij **Udostępnij** (kwadrat ze strzałką) i wybierz **Do ekranu początkowego**, potem **Dodaj**.
3. Uruchamiaj apkę z ikony. Za pierwszym razem pozwól na mikrofon, kiedy apka o to zapyta.
4. Lepsze głosy lektora: **Ustawienia → Dostępność → Treść mówiona → Głosy**. Pobierz wersję „Rozszerzony” lub „Premium” dla języka, którego się uczysz.

## Aktualizacja
Po zmianie plików podbij `VERSION` w `sw.js` (np. `poliglotka-v2`) i wgraj pliki ponownie. Telefon pobierze nową wersję przy następnym uruchomieniu z internetem.

## Ważne
- Apka zapisana na ekranie początkowym ma **osobne dane** niż ta sama strona otwarta w Safari. Ucz się zawsze z ikony.
- Raz na jakiś czas zrób **kopię zapasową** (Ustawienia → Zapisz kopię). iOS może usunąć dane stron, gdy brakuje miejsca.
- Nie wklejaj do „Czytaj” poufnych dokumentów z pracy. Tekst zostaje na telefonie, ale link „Tłumacz Google” wysyła do Google wybrane słowo.
