import Footer from "../components/Footer";

function PrivacyPage() {
  return (
    <>
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 p-5">
        <h1 className="text-2xl font-bold">Polityka prywatności</h1>
        <h2 className="text-lg font-semibold">Co przechowujemy</h2>
        <ul className="list-disc pl-6">
          <li>adres e-mail (logowanie i wysyłka powiadomień),</li>
          <li>skrót hasła (jeśli konto ma hasło) oraz opcjonalną nazwę użytkownika,</li>
          <li>identyfikator konta Google lub Discord, jeśli się nimi logujesz (bez nazwy, zdjęcia i tokenów),</li>
          <li>
            Twoje alerty: kryteria wyszukiwania, nazwa alertu, opcjonalnie adres webhooka
            Discord (widoczny tylko dla Ciebie),
          </li>
          <li>historię powiadomień: przez 30 dni, potem jest usuwana automatycznie.</li>
        </ul>
        <h2 className="text-lg font-semibold">Czego nie przechowujemy</h2>
        <p>
          Adresów IP ani danych przeglądarki nie zapisujemy w bazie ani w logach
          aplikacji. Nie używamy analityki ani śledzących plików cookie. Token
          sesji jest trzymany w pamięci karty przeglądarki do jej zamknięcia.
        </p>
        <h2 className="text-lg font-semibold">Usunięcie danych</h2>
        <p>
          Konto i wszystkie powiązane dane (alerty, powiadomienia) możesz usunąć
          samodzielnie w ustawieniach profilu. Możesz też napisać na
          mieszkaniownik@gmail.com.
        </p>
      </main>
      <Footer />
    </>
  );
}

export default PrivacyPage;
