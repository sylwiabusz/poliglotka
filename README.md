# Poliglotka – angielski od zera (PWA)

Apka do nauki angielskiego od zera, z objaśnieniami po polsku. Działa w Safari na iPhonie. Po dodaniu do ekranu początkowego wygląda jak zwykła aplikacja i działa offline. Nie ma w niej AI, kont ani reklam. Postęp zostaje na urządzeniu.

## Leon
Przewodnikiem jest Leon, kremowy golden retriever (rysunek wektorowy w `leon.js`, bez zewnętrznych obrazków). Opowiada historię swojej pani Sylwii, zapowiada scenki i odzywa się w ważnych momentach: na start, przy pierwszym ćwiczeniu nowego typu, przy serii 5 dobrych odpowiedzi, na koniec lekcji i rozdziału. Drzemie, gdy dawno Cię nie było.

## Jak uczy
- **Ścieżka z historią.** Sylwia przeprowadza się do Londynu razem z Leonem. Kurs ma 12 rozdziałów i 48 lekcji: od „Hello” do czasu przeszłego i planów. Następna lekcja jest zawsze jedna, wyraźnie oznaczona przyciskiem START.
- **Lekcja trwa 3–5 minut:**
  1. scenka (dialog z lektorem),
  2. nowe słowa,
  3. szybkie sprawdzenie,
  4. łączenie par,
  5. wskazówka gramatyczna,
  6. układanie zdań z kafelków,
  7. uzupełnianie luk,
  8. dyktando ze słuchu,
  9. wybór odpowiedzi w rozmowie,
  10. powiedzenie zdania na głos.
- **Błędy wracają na końcu lekcji**, aż je poprawisz. Nie ma żyć ani kar.
- **Powtórki FSRS:** słowa i zdania z ukończonych lekcji wracają wtedy, gdy zaczynasz je zapominać.
- **Motywacja:** seria dni 🔥, dzienny cel w XP, licznik poprawnych odpowiedzi z rzędu, konfetti i korony za lekcje bez błędu.
- **Ćwicz:**
  - Szybkie pary na czas (z rekordem),
  - Układanka zdań,
  - Scenki do słuchania,
  - Ściągawki,
  - Czytanie własnych tekstów.
- **Słówka:** lista poznanych słów z siłą pamięci. Możesz też dodać własne.

Zawartość kursu jest w `course-en.js`. Kolejny język to nowy plik w tym samym formacie.

## Publikacja (GitHub Pages)
Wgraj wszystkie pliki z tego folderu do repozytorium, a potem wybierz **Settings → Pages → main / (root)**.

## Instalacja na iPhonie
1. Otwórz adres apki w Safari.
2. Stuknij **Udostępnij**, potem **Do ekranu początkowego**.
3. Uruchamiaj apkę z ikony.

Lepsze głosy lektora pobierzesz w iPhonie: Ustawienia → Dostępność → Treść mówiona → Głosy → English → wersja „Rozszerzony” lub „Premium”.

## Aktualizacja
Po zmianie plików podbij `VERSION` w `sw.js` i wgraj pliki ponownie.
