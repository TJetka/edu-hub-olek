# Kosmiczne liczby

## Cel

Samodzielny test matematyczny po polsku dla sześciolatka, który dobrze liczy i dopiero uczy się czytać. Zachowuj wygląd z kotem Milo i pięcioma planetami. Jedno zadanie na ekranie, duże przyciski i krótkie polecenia. Nie dodawaj presji czasu, kont, reklam, analityki ani połączeń z usługami AI.

## Zasady treści

- Limit od 0 do 1000 włącznie obejmuje składniki, odjemne, odjemniki, czynniki, wyniki, wszystkie opcje wyboru, podpowiedzi i dogrywkę.
- Każda runda zaczyna się rozgrzewką. Duże odejmowania bazują na całych dziesiątkach lub setkach, bez wielokrotnej zamiany rzędów. Iloczyny oraz opcje odpowiedzi przy mnożeniu są do 100 także w finale i dogrywce. Zacznij od trzech łatwych podwojeń. Używaj 2, 3, 5 i 10. Liczby powyżej 10 można tylko podwajać w zakresie 11–14 albo 20, 30, 40, 50.
- Na ekranie startowym pozwól wybrać lub wylosować inny zestaw, uruchomić cały test bądź dotknąć dowolnej planety. Pojedyncza planeta zawiera dokładnie 8 zadań z wybranego zestawu i ma własny zapis. Zachowuj oddzielnie postęp pełnego testu oraz planet dla każdego numeru.
- Dziecko wybiera odpowiedzi dotykiem. Numer zestawu da się zmienić przyciskami, wpisanie numeru jest opcjonalne. Lektor ma mówić po polsku. Zadbaj też o możliwość gry bez dźwięku.
- Przy podzielności przez 2, 5 i 10 pokaż najpierw grupowanie, niepełną grupę i znaczenie ostatniej cyfry. Podaj dokładną liczbę wymaganych zaznaczeń.
- Pierwsze trafienie daje gwiazdkę. Wynik bez podpowiedzi jest osobną miarą. Powtórki i dogrywka nie zmieniają wyniku głównego.
- Teksty i pola z historii traktuj jako dane. Nie wstawiaj dowolnych wartości z pamięci lub adresu do HTML. Nie zapisuj nazwisk ani innych danych dziecka.

## Pliki i testy

1. Edytuj src/questions.js (generator i podpowiedzi), src/app.js (interakcje), src/styles.css i src/layout.html (wygląd). Zachowaj licencję src/OFL.txt.
2. Nigdy nie poprawiaj ręcznie docs/index.html. Jest wynikiem budowania i musi pozostać samodzielnym plikiem. Nie dodawaj ścieżek zależnych od katalogu głównego domeny.
3. Uruchom `npm run check` po zmianach. Nie wymaga instalacji zależności. Zapisuj razem źródła, testy i zbudowany plik docs/index.html.
4. Sprawdź telefon w pionie, duże liczby, panel rodzica, podpowiedzi, wybór dwóch odpowiedzi, wznowienie po odświeżeniu i wynik. Sprawdź dostępność głosu na urządzeniu, jeśli zmieniasz czytanie.
5. Ten sam numer w danej serii musi oznaczać identyczne działania i opcje. Kolejność przycisków może się zmieniać. Przy zmianie algorytmu lub znaczenia indeksów zaktualizuj SERIES i opisz sposób zachowania historii. Nie przypisuj starych odpowiedzi do nowych działań.

Publikuj tylko w ramach wspólnej strony zgodnie z głównym README.
