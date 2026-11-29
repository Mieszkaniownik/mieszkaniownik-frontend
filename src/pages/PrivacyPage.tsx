import Footer from "../components/Footer";

function PrivacyPage() {
  return (
    <>
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-5">
        <h1 className="text-2xl font-bold">Polityka prywatności</h1>
        <h2 className="text-lg font-semibold">Kto odpowiada za dane</h2>
        <p>
          Administratorem danych jest operator serwisu. Kontakt w sprawach
          prywatności:{" "}
          <a href="mailto:privacy@ksztabert.eu" className="underline">
            privacy@ksztabert.eu
          </a>
          .
        </p>
        <h2 className="text-lg font-semibold">Jakie dane zbieramy i po co</h2>
        <ul className="list-disc pl-6">
          <li>adres e-mail (logowanie i wysyłka powiadomień),</li>
          <li>
            skrót hasła (jeśli konto ma hasło) oraz opcjonalną nazwę
            użytkownika,
          </li>
          <li>
            identyfikator konta Google lub Discord, jeśli się nimi logujesz (bez
            nazwy, zdjęcia i tokenów),
          </li>
          <li>
            Twoje alerty: kryteria wyszukiwania, nazwa alertu, opcjonalnie adres
            webhooka Discord (widoczny tylko dla Ciebie),
          </li>
          <li>
            historię powiadomień oraz dziennik czynności administratorów (audit
            log).
          </li>
        </ul>
        <p>
          Dane służą wyłącznie do prowadzenia konta, wyszukiwania ofert i
          wysyłania powiadomień oraz do ochrony serwisu.
        </p>
        <h2 className="text-lg font-semibold">Podstawa prawna</h2>
        <ul className="list-disc pl-6">
          <li>
            art. 6 ust. 1 lit. b RODO: prowadzenie konta i świadczenie usługi
            powiadomień,
          </li>
          <li>
            art. 6 ust. 1 lit. f RODO: bezpieczeństwo serwisu i ochrona przed
            nadużyciami.
          </li>
        </ul>
        <h2 className="text-lg font-semibold">Jak długo przechowujemy dane</h2>
        <ul className="list-disc pl-6">
          <li>dane konta i alerty: do usunięcia konta,</li>
          <li>powiadomienia: 30 dni, potem są usuwane automatycznie,</li>
          <li>dziennik czynności administratorów: 180 dni,</li>
          <li>
            logi sieciowe i bezpieczeństwa u Cloudflare: według ustawień tego
            dostawcy.
          </li>
        </ul>
        <h2 className="text-lg font-semibold">Odbiorcy danych</h2>
        <ul className="list-disc pl-6">
          <li>Resend: dostarczanie wiadomości e-mail,</li>
          <li>
            Cloudflare: obsługa sieci i zabezpieczeń oraz logi dostępu
            zawierające adresy IP,
          </li>
          <li>
            Google i Discord: logowanie przez te konta, jeśli z niego
            korzystasz.
          </li>
        </ul>
        <p>Nie sprzedajemy danych, nie używamy ich do reklam ani analityki.</p>
        <h2 className="text-lg font-semibold">Twoje prawa</h2>
        <p>
          Masz prawo dostępu do danych, ich sprostowania, usunięcia,
          ograniczenia przetwarzania, sprzeciwu oraz przenoszenia. Konto i
          powiązane dane (alerty, powiadomienia) usuniesz samodzielnie w
          ustawieniach profilu. W pozostałych sprawach napisz na{" "}
          <a href="mailto:privacy@ksztabert.eu" className="underline">
            privacy@ksztabert.eu
          </a>
          . Masz też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych
          Osobowych (ul. Stawki 2, 00-193 Warszawa,{" "}
          <a href="https://uodo.gov.pl" className="underline">
            uodo.gov.pl
          </a>
          ).
        </p>
        <h2 className="text-lg font-semibold">Cookies i pamięć przeglądarki</h2>
        <p>
          Nie używamy analityki ani śledzących plików cookie. Token sesji jest
          trzymany w pamięci karty przeglądarki (sessionStorage) do jej
          zamknięcia i jest niezbędny do logowania.
        </p>
        <p className="text-sm text-gray-500">
          Ostatnia aktualizacja: 29 listopada 2026
        </p>
      </main>
      <Footer />
    </>
  );
}

export default PrivacyPage;
