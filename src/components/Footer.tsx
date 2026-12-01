import { BotIcon, HomeIcon, MailIcon, MessageCircleIcon, ShieldIcon } from "lucide-react";

function Footer() {
  return (
    <footer className="flex w-full flex-col gap-6 bg-blue-950 p-8 text-white">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        {/* Main Footer Content */}
        <div className="grid w-full grid-cols-1 justify-items-center gap-8 sm:grid-cols-2">
          {/* About Section */}
          <div className="flex max-w-xs flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-2">
              <HomeIcon size={24} />
              <h3 className="text-xl font-bold">MIESZKANIOWNIK</h3>
            </div>
            <p className="text-sm text-gray-300">
              Powiadomienia o nowych ogłoszeniach mieszkań dla studentów.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center gap-3">
            <h3 className="text-lg font-semibold">Szybkie linki</h3>
            <div className="flex flex-col items-center gap-2 text-sm">
              <a
                href="https://discord.gg/W2SCjUYXCe"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 underline-offset-4 transition-colors hover:text-gray-300 hover:underline"
              >
                <MessageCircleIcon size={16} />
                Serwer Discord
              </a>
              <a
                href="mailto:mieszkaniownik@gmail.com"
                className="flex items-center gap-2 underline-offset-4 transition-colors hover:text-gray-300 hover:underline"
              >
                <MailIcon size={16} />
                Kontakt Email
              </a>
              <a
                href="/privacy"
                className="flex items-center gap-2 underline-offset-4 transition-colors hover:text-gray-300 hover:underline"
              >
                <ShieldIcon size={16} />
                Polityka prywatności
              </a>
              <a
                href="https://discord.com/oauth2/authorize?client_id=1422117898389819532&scope=bot&permissions=268435456"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 underline-offset-4 transition-colors hover:text-gray-300 hover:underline"
              >
                <BotIcon size={16} />
                Bot Discord
              </a>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Wersja beta. Projekt studencki i hobbystyczny, bez gwarancji dostępności i ciągłości działania. Dane mogą zostać usunięte, a funkcje zmienione bez uprzedzenia.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
