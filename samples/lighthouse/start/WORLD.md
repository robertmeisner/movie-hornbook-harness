# Nocna wachta

To przykładowy świat do próby ruchu. Wszystkie wymiary są roboczymi założeniami z rysunku. Decyzje o historii należą do autora filmu.

## Co ma zrozumieć widz

Latarnik chwyta dźwignię. Dopiero gdy ją pociągnie, zapala się światło. Najpierw obejrzyj [pięciosekundową próbę](assets/sources/latarnia/watch.gif) bez objaśnień. W którym momencie masz pewność, że latarnik uruchomił światło?

## Co pozostaje na miejscu

Latarnia stoi nad morzem. W oszklonym pomieszczeniu na szczycie stoi soczewka na cokole. Przy tej samej ścianie pozostają właz i sterowanie. W tym widoku latarnik stoi na lewo od dźwigni, a dźwignia na lewo od soczewki. Przy zmianie kamery kierunki w kadrze mogą się odwrócić. Wzajemne położenie tych obiektów zostaje takie samo.

[Plan pomieszczenia](assets/sources/latarnia/plan.png) zakłada 4,70 × 4,30 m. Średnica soczewki to 1,36 m, a podstawy 1 m. Dźwignia ma 47 cm i obraca się wokół osi na wysokości 83 cm. Przejście szerokości 60 cm wymaga zamkniętego, równego z podłogą włazu. Przy mechanizmie zostają około 3 cm zapasu w rzucie z góry.

## Co zależy od sceny

| Scena | Co sprawdzamy | Wspólne elementy |
| --- | --- | --- |
| `zapalenie` | Widać zamknięcie dłoni, obrót dźwigni i dopiero potem światło. | Latarnik, dźwignia, pomieszczenie, noc nad morzem |
| `powrot` | Propozycja kolejnej sceny. Latarnik wraca do włazu. Najpierw trzeba sprawdzić, czy ma którędy przejść. | Ta sama postać, mechanizm, pomieszczenie i otoczenie |

Druga scena jest pomysłem. Nie ma dla niej nagrania. Po zmianie planu pomieszczenia trzeba ponownie sprawdzić obie sceny. Zmiana samego zbliżenia dłoni dotyczy tylko zapalenia światła.

## Co wymaga sprawdzenia

- W rzucie z boku widać stałą długość ramienia i przedramienia. Do pełnej oceny zasięgu ręki brakuje położenia barku w głąb kadru.
- Przy końcu zakresu ruchu obrys gałki wystaje o około 6 mm poza oszacowany obrys mechanizmu po stronie oddalonej od przejścia. Przed dokładniejszą inscenizacją uwzględnij całą gałkę.
- Nie sprawdzono nośności włazu, ruchu przy jego otwieraniu ani przejścia człowieka w trzech wymiarach.

## Gdzie znaleźć materiały

[Rejestr i historia zmian](assets/registry.json) zawierają powiązania między scenami a materiałami. Wpisy w `changes` dopisuj po zmianie zachowanego źródła lub wyboru. Zachowaj oryginały oraz materiały potrzebne do odtworzenia zaakceptowanych ujęć.

[Arkusz klatek](assets/sources/latarnia/inspection.png) pozwala porównać chwyt z ruchem. [Źródło animacji](assets/sources/latarnia/watch.py) używa Pythona, Pillow i czcionki Arial Bold w Windows. Do eksperymentów skopiuj sam skrypt do pustego katalogu roboczego. Uruchomiony zapisuje pliki obok siebie i może zastąpić wcześniejsze wyniki.
## Oznaczenie włazu
Na górnej powierzchni zamkniętego włazu jest namalowany duży biały trójkąt. Właz pozostaje zamknięty.
