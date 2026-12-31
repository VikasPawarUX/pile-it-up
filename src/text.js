// Every word of the game. To add a language, copy `en`, name it by its code, translate the right-hand sides, and run tools/make-fonts.py if it is not written in the letters of Lilita One.
// {n} and so on are filled in by the game. A line that is missing (daily piles and challenges, which are hidden) falls back to English.
// the version players see in the settings; tools/build-poki.sh names the zip after it
export const VERSION = '1.5';
export const TEXT = { en: {
    starDone: "Finished", starHigh: "Height", starSafe: "No falls", high: "Reach the line for a star!", replay: "Play again", levels: "Levels",
    gallery: 'Gallery', snap: 'Take a photo', noShots: 'Tap the camera while you play. Your photos are kept here!', sureShot: 'Delete this photo?', del: 'Delete', noRoom: 'No room for more photos',
  title: 'Pile It Up!', play: 'Play', level: 'Level {n}/{all}', critters: 'Critters', fruit: 'Fruit', tea: 'Tea Party', circus: 'Circus', moon: 'Moon',
  daily: 'Daily', dares: 'Challenges', dareHint: 'Small tables, odd mixes', dareDone: '{n} of {all} done', nextDare: 'Next one', dayDone: 'Done for today!', tomorrow: 'A new pile tomorrow',
  tip: 'The plank tips: weigh both sides!', light: 'Low gravity: easy does it!',
  drag: 'Drag everything onto the table!', turn: 'Hold an object to rotate it!', slice: "Tap to slice, or keep it whole!", jam: "Jam is sticky!", taped: "Taped objects can't be moved!", win: 'Balanced!', fresh: 'New item!', pick: 'Pick one', isNew: 'NEW', done: '{room} complete!', shut: 'Finish {room} first!', next: 'Next', onward: 'Play Next', all: 'You balanced everything!', home: 'Home',
  settings: 'Settings', tune: 'Music', sounds: 'Sounds', restart: 'Start this level again', prev: 'Previous', more: 'Next', close: 'Close',
  area: 'Table. Drag the objects onto it so that nothing falls. Hold an object to rotate it.', wipe: 'Reset game', sure: 'Lose all progress?', keep: 'Keep it',
},
  'de': {
    starDone: "Geschafft", starHigh: "Höhe", starSafe: "Kein Sturz", high: "Erreiche die Linie für einen Stern!", replay: "Nochmal", levels: "Level",
    slice: "Tippe zum Schneiden oder lass es ganz!", jam: "Marmelade klebt!", taped: "Festgeklebtes bleibt, wo es ist!",
    gallery: 'Galerie', snap: 'Foto machen', noShots: 'Tippe beim Spielen auf die Kamera. Hier landen deine Fotos!', sureShot: 'Dieses Foto löschen?', del: 'Löschen', noRoom: 'Kein Platz für weitere Fotos',
    play: 'Spielen', critters: 'Tiere', fruit: 'Obst', tea: 'Teeparty', circus: 'Zirkus', moon: 'Mond', tip: 'Das Brett kippt: beide Seiten beladen!', light: 'Wenig Schwerkraft: ganz sachte!', drag: 'Zieh alles auf den Tisch!', turn: 'Halte ein Teil gedrückt, um es zu drehen!', win: 'Geschafft!', fresh: 'Neues Teil!', pick: 'Such dir eins aus',
    isNew: 'NEU', done: '{room} geschafft!', shut: 'Erst {room} schaffen!', next: 'Weiter', onward: 'Weiterspielen', all: 'Du hast alles gestapelt!', home: 'Start', settings: 'Einstellungen', tune: 'Musik', sounds: 'Töne', wipe: 'Zurücksetzen', sure: 'Fortschritt löschen?', keep: 'Behalten', level: 'Level {n}/{all}', restart: 'Level neu starten', close: 'Schließen', area: 'Tisch. Zieh die Teile darauf, ohne dass etwas herunterfällt. Halte ein Teil gedrückt, um es zu drehen.',
  },
  'fr': {
    starDone: "Terminé", starHigh: "Hauteur", starSafe: "Sans chute", high: "Atteins la ligne pour une étoile !", replay: "Rejouer", levels: "Niveaux",
    slice: "Touche pour couper, ou garde-le entier !", jam: "La confiture, ça colle !", taped: "Les objets scotchés ne bougent pas !",
    gallery: 'Galerie', snap: 'Prendre une photo', noShots: 'Touche l’appareil photo en jouant. Tes photos seront gardées ici\u00a0!', sureShot: 'Supprimer cette photo\u00a0?', del: 'Supprimer', noRoom: 'Plus de place pour les photos',
    play: 'Jouer', critters: 'Animaux', fruit: 'Fruits', tea: 'Goûter', circus: 'Cirque', moon: 'Lune', tip: 'La planche bascule\u00a0: charge les deux côtés\u00a0!', light: 'Faible gravité\u00a0: tout en douceur\u00a0!', drag: 'Pose tout sur la table\u00a0!', turn: 'Reste appuyé sur un objet pour le tourner\u00a0!', win: 'En équilibre\u00a0!', fresh: 'Nouvel objet\u00a0!', pick: 'Choisis-en un',
    isNew: 'NEUF', done: '{room}\u00a0: terminé\u00a0!', shut: 'Termine d’abord\u00a0: {room}', next: 'Suivant', onward: 'Continuer', all: 'Tout tient en équilibre\u00a0!', home: 'Accueil', settings: 'Réglages', tune: 'Musique', sounds: 'Sons', wipe: 'Réinitialiser', sure: 'Effacer la progression\u00a0?', keep: 'Garder', level: 'Niveau {n}/{all}', restart: 'Recommencer ce niveau', close: 'Fermer', area: 'Table. Fais glisser les objets dessus sans rien faire tomber. Reste appuyé sur un objet pour le tourner.',
  },
  'es': {
    starDone: "Completado", starHigh: "Altura", starSafe: "Sin caídas", high: "¡Llega a la línea y gana una estrella!", replay: "Repetir", levels: "Niveles",
    slice: "¡Toca para cortar o déjalo entero!", jam: "¡La mermelada es pegajosa!", taped: "¡Lo pegado con cinta no se mueve!",
    gallery: 'Galería', snap: 'Hacer una foto', noShots: 'Toca la cámara mientras juegas. ¡Tus fotos se guardan aquí!', sureShot: '¿Borrar esta foto?', del: 'Borrar', noRoom: 'No queda espacio para más fotos',
    play: 'Jugar', critters: 'Animales', fruit: 'Frutas', tea: 'Merienda', circus: 'Circo', moon: 'Luna', tip: 'La tabla se inclina: ¡equilibra los dos lados!', light: 'Poca gravedad: ¡con cuidado!', drag: '¡Arrastra todo a la mesa!', turn: '¡Mantén pulsado un objeto para girarlo!', win: '¡En equilibrio!', fresh: '¡Nuevo objeto!', pick: 'Elige uno',
    isNew: 'NUEVO', done: '¡{room}: completado!', shut: 'Completa primero: {room}', next: 'Siguiente', onward: 'Seguir jugando', all: '¡Lo has equilibrado todo!', home: 'Inicio', settings: 'Ajustes', tune: 'Música', sounds: 'Sonidos', wipe: 'Reiniciar juego', sure: '¿Borrar el progreso?', keep: 'Conservar', level: 'Nivel {n}/{all}', restart: 'Reiniciar este nivel', close: 'Cerrar', area: 'Mesa. Arrastra los objetos sobre ella sin que caiga nada. Mantén pulsado un objeto para girarlo.',
  },
  'pt': {
    starDone: "Concluído", starHigh: "Altura", starSafe: "Sem quedas", high: "Alcance a linha e ganhe uma estrela!", replay: "Repetir", levels: "Níveis",
    slice: "Toque para cortar ou deixe inteiro!", jam: "Geleia gruda!", taped: "Objetos colados com fita não se movem!",
    gallery: 'Galeria', snap: 'Tirar uma foto', noShots: 'Toque na câmera enquanto joga. Suas fotos ficam guardadas aqui!', sureShot: 'Apagar esta foto?', del: 'Apagar', noRoom: 'Sem espaço para mais fotos',
    play: 'Jogar', critters: 'Animais', fruit: 'Frutas', tea: 'Hora do chá', circus: 'Circo', moon: 'Lua', tip: 'A tábua inclina: equilibre os dois lados!', light: 'Pouca gravidade: vá com calma!', drag: 'Arraste tudo para a mesa!', turn: 'Segure um item para girar!', win: 'Equilibrado!', fresh: 'Novo item!', pick: 'Escolha um',
    isNew: 'NOVO', done: '{room}: completo!', shut: 'Complete primeiro: {room}', next: 'Próximo', onward: 'Continuar', all: 'Você equilibrou tudo!', home: 'Início', settings: 'Ajustes', tune: 'Música', sounds: 'Sons', wipe: 'Reiniciar jogo', sure: 'Apagar o progresso?', keep: 'Manter', level: 'Nível {n}/{all}', restart: 'Reiniciar este nível', close: 'Fechar', area: 'Mesa. Arraste os itens para cima dela sem deixar nada cair. Segure um item para girar.',
  },
  'it': {
    starDone: "Finito", starHigh: "Altezza", starSafe: "Zero cadute", high: "Raggiungi la linea per una stella!", replay: "Rigioca", levels: "Livelli",
    slice: "Tocca per tagliare o lascia intero!", jam: "La marmellata è appiccicosa!", taped: "Gli oggetti con il nastro non si spostano!",
    gallery: 'Galleria', snap: 'Scatta una foto', noShots: 'Tocca la fotocamera mentre giochi. Le tue foto restano qui!', sureShot: 'Eliminare questa foto?', del: 'Elimina', noRoom: 'Non c’è più spazio per le foto',
    play: 'Gioca', critters: 'Animali', fruit: 'Frutta', tea: 'Ora del tè', circus: 'Circo', moon: 'Luna', tip: 'L’asse si inclina: bilancia i due lati!', light: 'Poca gravità: fai piano!', drag: 'Trascina tutto sul tavolo!', turn: 'Tieni premuto un oggetto per girarlo!', win: 'In equilibrio!', fresh: 'Nuovo oggetto!', pick: 'Scegline uno',
    isNew: 'NUOVO', done: '{room}: completato!', shut: 'Prima completa: {room}', next: 'Avanti', onward: 'Continua', all: 'Hai messo tutto in equilibrio!', home: 'Home', settings: 'Impostazioni', tune: 'Musica', sounds: 'Suoni', wipe: 'Azzera il gioco', sure: 'Cancellare i progressi?', keep: 'Mantieni', level: 'Livello {n}/{all}', restart: 'Ricomincia il livello', close: 'Chiudi', area: 'Tavolo. Trascina gli oggetti sopra senza far cadere nulla. Tieni premuto un oggetto per girarlo.',
  },
  'nl': {
    starDone: "Klaar", starHigh: "Hoogte", starSafe: "Niets viel", high: "Haal de lijn voor een ster!", replay: "Opnieuw", levels: "Levels",
    slice: "Tik om te snijden, of laat het heel!", jam: "Jam plakt!", taped: "Vastgeplakte dingen blijven staan!",
    gallery: 'Galerij', snap: 'Maak een foto', noShots: 'Tik tijdens het spelen op de camera. Hier worden je foto’s bewaard!', sureShot: 'Deze foto verwijderen?', del: 'Verwijderen', noRoom: 'Geen ruimte voor meer foto’s',
    play: 'Spelen', critters: 'Dieren', fruit: 'Fruit', tea: 'Theekrans', circus: 'Circus', moon: 'Maan', tip: 'De plank kantelt: belast beide kanten!', light: 'Weinig zwaartekracht: rustig aan!', drag: 'Sleep alles op de tafel!', turn: 'Houd een ding vast om het te draaien!', win: 'In balans!', fresh: 'Iets nieuws!', pick: 'Kies er één',
    isNew: 'NIEUW', done: '{room} voltooid!', shut: 'Voltooi eerst {room}!', next: 'Volgende', onward: 'Speel verder', all: 'Alles is in balans!', home: 'Home', settings: 'Instellingen', tune: 'Muziek', sounds: 'Geluiden', wipe: 'Spel wissen', sure: 'Alle voortgang wissen?', keep: 'Bewaren', level: 'Level {n}/{all}', restart: 'Level opnieuw starten', close: 'Sluiten', area: 'Tafel. Sleep de dingen erop zonder dat er iets valt. Houd een ding vast om het te draaien.',
  },
  'pl': {
    starDone: "Ukończone", starHigh: "Wysokość", starSafe: "Bez upadku", high: "Sięgnij linii i zdobądź gwiazdkę!", replay: "Zagraj znów", levels: "Poziomy",
    slice: "Stuknij, by przekroić, lub zostaw!", jam: "Dżem się klei!", taped: "Przyklejonych rzeczy nie da się ruszyć!",
    gallery: 'Galeria', snap: 'Zrób zdjęcie', noShots: 'Dotknij aparatu podczas gry. Tutaj znajdziesz swoje zdjęcia!', sureShot: 'Usunąć to zdjęcie?', del: 'Usuń', noRoom: 'Brak miejsca na zdjęcia',
    play: 'Graj', critters: 'Zwierzęta', fruit: 'Owoce', tea: 'Herbatka', circus: 'Cyrk', moon: 'Księżyc', tip: 'Deska się przechyla: obciąż obie strony!', light: 'Słaba grawitacja: delikatnie!', drag: 'Przeciągnij wszystko na stół!', turn: 'Przytrzymaj przedmiot, aby go obrócić!', win: 'Równowaga!', fresh: 'Nowy przedmiot!', pick: 'Wybierz jeden',
    isNew: 'NOWE', done: '{room}: ukończone!', shut: 'Najpierw ukończ: {room}', next: 'Dalej', onward: 'Graj dalej', all: 'Wszystko w równowadze!', home: 'Start', settings: 'Ustawienia', tune: 'Muzyka', sounds: 'Dźwięki', wipe: 'Zresetuj grę', sure: 'Usunąć postępy?', keep: 'Zachowaj', level: 'Poziom {n}/{all}', restart: 'Zacznij poziom od nowa', close: 'Zamknij', area: 'Stół. Przeciągnij na niego przedmioty tak, by nic nie spadło. Przytrzymaj przedmiot, aby go obrócić.',
  },
  'tr': {
    starDone: "Bitti", starHigh: "Yükseklik", starSafe: "Düşen yok", high: "Çizgiye ulaş, yıldızı kap!", replay: "Tekrar oyna", levels: "Seviyeler",
    slice: "Kesmek için dokun ya da bütün bırak!", jam: "Reçel yapışır!", taped: "Bantlı nesneler yerinden oynamaz!",
    gallery: 'Galeri', snap: 'Fotoğraf çek', noShots: 'Oynarken kameraya dokun. Fotoğrafların burada saklanır!', sureShot: 'Bu fotoğraf silinsin mi?', del: 'Sil', noRoom: 'Yeni fotoğraf için yer yok',
    play: 'Oyna', critters: 'Hayvanlar', fruit: 'Meyveler', tea: 'Çay Partisi', circus: 'Sirk', moon: 'Ay', tip: 'Tahta devrilir: iki yanı dengele!', light: 'Düşük yer çekimi: yavaş yavaş!', drag: 'Her şeyi masaya sürükle!', turn: 'Döndürmek için eşyayı basılı tut!', win: 'Dengede!', fresh: 'Yeni eşya!', pick: 'Birini seç',
    isNew: 'YENİ', done: '{room} tamamlandı!', shut: 'Önce bitir: {room}', next: 'İleri', onward: 'Devam et', all: 'Her şeyi dengeledin!', home: 'Ana sayfa', settings: 'Ayarlar', tune: 'Müzik', sounds: 'Sesler', wipe: 'Oyunu sıfırla', sure: 'İlerleme silinsin mi?', keep: 'Kalsın', level: 'Bölüm {n}/{all}', restart: 'Bölümü yeniden başlat', close: 'Kapat', area: 'Masa. Hiçbir şey düşmeden eşyaları üstüne sürükle. Döndürmek için eşyayı basılı tut.',
  },
  'sv': {
    starDone: "Klart", starHigh: "Höjd", starSafe: "Inget föll", high: "Nå linjen för en stjärna!", replay: "Spela igen", levels: "Nivåer",
    slice: "Tryck för att skära, eller låt den vara hel!", jam: "Sylt är kladdigt!", taped: "Fasttejpade saker går inte att flytta!",
    gallery: 'Galleri', snap: 'Ta ett foto', noShots: 'Tryck på kameran när du spelar. Dina foton sparas här!', sureShot: 'Ta bort fotot?', del: 'Ta bort', noRoom: 'Ingen plats för fler foton',
    play: 'Spela', critters: 'Djur', fruit: 'Frukt', tea: 'Tekalas', circus: 'Cirkus', moon: 'Måne', tip: 'Plankan tippar: lägg vikt på båda sidor!', light: 'Svag gravitation: ta det lugnt!', drag: 'Dra allt till bordet!', turn: 'Håll på en sak för att vrida den!', win: 'I balans!', fresh: 'Ny sak!', pick: 'Välj en',
    isNew: 'NY', done: '{room} klart!', shut: 'Klara {room} först!', next: 'Nästa', onward: 'Spela vidare', all: 'Allt är i balans!', home: 'Hem', settings: 'Inställningar', tune: 'Musik', sounds: 'Ljud', wipe: 'Nollställ spelet', sure: 'Radera alla framsteg?', keep: 'Behåll', level: 'Nivå {n}/{all}', restart: 'Börja om nivån', close: 'Stäng', area: 'Bord. Dra sakerna till det utan att något faller. Håll på en sak för att vrida den.',
  },
  'da': {
    starDone: "Klaret", starHigh: "Højde", starSafe: "Intet faldt", high: "Nå linjen og få en stjerne!", replay: "Spil igen", levels: "Baner",
    slice: "Tryk for at skære, eller lad den være hel!", jam: "Syltetøj klistrer!", taped: "Fasttapede ting kan ikke flyttes!",
    gallery: 'Galleri', snap: 'Tag et foto', noShots: 'Tryk på kameraet, mens du spiller. Dine fotos gemmes her!', sureShot: 'Slet dette foto?', del: 'Slet', noRoom: 'Ikke plads til flere fotos',
    play: 'Spil', critters: 'Dyr', fruit: 'Frugt', tea: 'Teselskab', circus: 'Cirkus', moon: 'Måne', tip: 'Planken vipper: læg vægt på begge sider!', light: 'Lav tyngdekraft: tag det roligt!', drag: 'Træk det hele op på bordet!', turn: 'Hold på en ting for at dreje den!', win: 'I balance!', fresh: 'Ny ting!', pick: 'Vælg en',
    isNew: 'NY', done: '{room} klaret!', shut: 'Klar {room} først!', next: 'Næste', onward: 'Spil videre', all: 'Alt er i balance!', home: 'Hjem', settings: 'Indstillinger', tune: 'Musik', sounds: 'Lyde', wipe: 'Nulstil spillet', sure: 'Slet alle fremskridt?', keep: 'Behold', level: 'Bane {n}/{all}', restart: 'Start banen forfra', close: 'Luk', area: 'Bord. Træk tingene op på det, uden at noget falder. Hold på en ting for at dreje den.',
  },
  'nb': {
    starDone: "Fullført", starHigh: "Høyde", starSafe: "Ingenting falt", high: "Nå linjen og få en stjerne!", replay: "Spill igjen", levels: "Nivåer",
    slice: "Trykk for å skjære, eller la den være hel!", jam: "Syltetøy klistrer!", taped: "Fastteipede ting kan ikke flyttes!",
    gallery: 'Galleri', snap: 'Ta et bilde', noShots: 'Trykk på kameraet mens du spiller. Bildene dine lagres her!', sureShot: 'Slette dette bildet?', del: 'Slett', noRoom: 'Ikke plass til flere bilder',
    play: 'Spill', critters: 'Dyr', fruit: 'Frukt', tea: 'Teselskap', circus: 'Sirkus', moon: 'Måne', tip: 'Planken vipper: legg vekt på begge sider!', light: 'Lav tyngdekraft: ta det rolig!', drag: 'Dra alt opp på bordet!', turn: 'Hold på en ting for å snu den!', win: 'I balanse!', fresh: 'Ny ting!', pick: 'Velg en',
    isNew: 'NY', done: '{room} fullført!', shut: 'Fullfør {room} først!', next: 'Neste', onward: 'Spill videre', all: 'Alt er i balanse!', home: 'Hjem', settings: 'Innstillinger', tune: 'Musikk', sounds: 'Lyder', wipe: 'Nullstill spillet', sure: 'Slette all framgang?', keep: 'Behold', level: 'Nivå {n}/{all}', restart: 'Start nivået på nytt', close: 'Lukk', area: 'Bord. Dra tingene opp på det uten at noe faller. Hold på en ting for å snu den.',
  },
  'id': {
    starDone: "Selesai", starHigh: "Tinggi", starSafe: "Tak jatuh", high: "Capai garis untuk dapat bintang!", replay: "Main lagi", levels: "Level",
    slice: "Ketuk untuk memotong, atau biarkan utuh!", jam: "Selai itu lengket!", taped: "Benda yang diselotip tidak bisa dipindah!",
    gallery: 'Galeri', snap: 'Ambil foto', noShots: 'Ketuk kamera saat bermain. Fotomu disimpan di sini!', sureShot: 'Hapus foto ini?', del: 'Hapus', noRoom: 'Tidak ada ruang untuk foto lagi',
    play: 'Main', critters: 'Hewan', fruit: 'Buah', tea: 'Pesta Teh', circus: 'Sirkus', moon: 'Bulan', tip: 'Papannya miring: seimbangkan kedua sisi!', light: 'Gravitasi rendah: pelan-pelan!', drag: 'Seret semuanya ke meja!', turn: 'Tahan benda untuk memutarnya!', win: 'Seimbang!', fresh: 'Benda baru!', pick: 'Pilih satu',
    isNew: 'BARU', done: '{room} selesai!', shut: 'Selesaikan {room} dulu!', next: 'Lanjut', onward: 'Lanjut main', all: 'Semuanya seimbang!', home: 'Beranda', settings: 'Pengaturan', tune: 'Musik', sounds: 'Suara', wipe: 'Atur ulang game', sure: 'Hapus semua progres?', keep: 'Simpan', level: 'Level {n}/{all}', restart: 'Ulangi level ini', close: 'Tutup', area: 'Meja. Seret benda ke atasnya tanpa ada yang jatuh. Tahan benda untuk memutarnya.',
  },
  'ru': {
    starDone: "Готово", starHigh: "Высота", starSafe: "Без падений", high: "Достань до линии — получи звезду!", replay: "Ещё раз", levels: "Уровни",
    slice: "Нажми и разрежь или оставь целым!", jam: "Варенье липкое!", taped: "Приклеенное скотчем не сдвинуть!",
    gallery: 'Галерея', snap: 'Сделать фото', noShots: 'Нажимай на камеру во время игры. Твои фото хранятся здесь!', sureShot: 'Удалить это фото?', del: 'Удалить', noRoom: 'Нет места для новых фото',
    play: 'Играть', critters: 'Зверята', fruit: 'Фрукты', tea: 'Чаепитие', circus: 'Цирк', moon: 'Луна', tip: 'Доска качается: нагрузи обе стороны!', light: 'Слабая гравитация: осторожно!', drag: 'Перетащи всё на стол!', turn: 'Удерживай предмет, чтобы повернуть!', win: 'Равновесие!', fresh: 'Новый предмет!', pick: 'Выбери один',
    isNew: 'НОВОЕ', done: '{room}: пройдено!', shut: 'Сначала пройди: {room}', next: 'Дальше', onward: 'Дальше', all: 'Всё в равновесии!', home: 'Домой', settings: 'Настройки', tune: 'Музыка', sounds: 'Звуки', wipe: 'Сбросить игру', sure: 'Удалить весь прогресс?', keep: 'Оставить', level: 'Уровень {n}/{all}', restart: 'Начать уровень заново', close: 'Закрыть', area: 'Стол. Перетащи на него предметы так, чтобы ничего не упало. Удерживай предмет, чтобы повернуть.',
  },
  'ja': {
    starDone: "クリア", starHigh: "高さ", starSafe: "落下なし", high: "線までとどくと星がもらえるよ！", replay: "もう一度", levels: "レベル",
    slice: "タップで切る？そのままでもOK！", jam: "ジャムはくっつくよ！", taped: "テープでとめたものは動かせないよ！",
    gallery: 'アルバム', snap: '写真をとる', noShots: 'プレイ中にカメラをタップしよう。写真はここに保存されるよ！', sureShot: 'この写真を消しますか？', del: '消す', noRoom: '写真を保存する空きがありません',
    play: 'プレイ', critters: 'どうぶつ', fruit: 'フルーツ', tea: 'お茶会', circus: 'サーカス', moon: '月', tip: '板がかたむくよ:左右のバランスを！', light: '重力が弱いよ:そっと置こう！', drag: 'ぜんぶテーブルにのせよう！', turn: '長押しでまわせるよ！', win: 'バランス成功！', fresh: '新アイテム！', pick: 'ひとつ選んでね',
    isNew: '新登場', done: '{room} クリア！', shut: '先に「{room}」をクリア！', next: '次へ', onward: '次をプレイ', all: 'ぜんぶ積み上げた！', home: 'ホーム', settings: '設定', tune: '音楽', sounds: '効果音', wipe: 'リセット', sure: 'データを消しますか？', keep: '消さない', level: 'レベル {n}/{all}', restart: 'このレベルをやり直す', close: '閉じる', area: 'テーブル。何も落とさないようにアイテムをのせよう。長押しでまわせます。',
  },
  'ko': {
    starDone: "완료", starHigh: "높이", starSafe: "낙하 없음", high: "선까지 쌓으면 별을 받아요!", replay: "다시 하기", levels: "레벨",
    slice: "탭해서 자르거나 통째로 써요!", jam: "잼은 끈적끈적해요!", taped: "테이프로 붙인 물건은 옮길 수 없어요!",
    gallery: '갤러리', snap: '사진 찍기', noShots: '플레이 중에 카메라를 눌러 보세요. 사진이 여기에 저장돼요!', sureShot: '이 사진을 지울까요?', del: '지우기', noRoom: '사진을 저장할 공간이 없어요',
    play: '플레이', critters: '동물', fruit: '과일', tea: '티 파티', circus: '서커스', moon: '달', tip: '판이 기울어요: 양쪽 균형을 맞추세요!', light: '중력이 약해요: 살살 놓으세요!', drag: '모두 테이블 위로 옮기세요!', turn: '길게 누르면 돌릴 수 있어요!', win: '균형 성공!', fresh: '새 아이템!', pick: '하나를 고르세요',
    isNew: '신규', done: '{room} 완료!', shut: '먼저 완료하세요: {room}', next: '다음', onward: '다음 플레이', all: '모두 쌓았어요!', home: '홈', settings: '설정', tune: '음악', sounds: '효과음', wipe: '게임 초기화', sure: '진행 상황을 지울까요?', keep: '유지하기', level: '레벨 {n}/{all}', restart: '이 레벨 다시 시작', close: '닫기', area: '테이블. 아무것도 떨어지지 않게 아이템을 올리세요. 길게 누르면 돌릴 수 있어요.',
  },
  'zh-CN': {
    starDone: "完成", starHigh: "高度", starSafe: "没有掉落", high: "堆到线的高度就能得到星星！", replay: "再玩一次", levels: "关卡",
    slice: "点一下切开，或者整个用！", jam: "果酱粘粘的！", taped: "贴了胶带的东西不能移动！",
    gallery: '相册', snap: '拍照', noShots: '游戏时点一下相机，照片会保存在这里！', sureShot: '删除这张照片？', del: '删除', noRoom: '没有空间保存更多照片',
    play: '开始', critters: '动物', fruit: '水果', tea: '茶会', circus: '马戏团', moon: '月球', tip: '木板会倾斜：两边要平衡！', light: '重力很小：轻轻放！', drag: '把所有东西拖到桌上！', turn: '按住物品可以旋转！', win: '平衡成功！', fresh: '新物品！', pick: '选一个',
    isNew: '新', done: '{room}完成！', shut: '先完成{room}！', next: '下一个', onward: '开始下一个', all: '全部平衡成功！', home: '主页', settings: '设置', tune: '音乐', sounds: '音效', wipe: '重置游戏', sure: '清除所有进度？', keep: '保留', level: '第 {n}/{all} 关', restart: '重新开始本关', close: '关闭', area: '桌子。把物品拖上去，别让东西掉下来。按住物品可以旋转。',
  },
  'zh-TW': {
    starDone: "完成", starHigh: "高度", starSafe: "零掉落", high: "堆到線的高度就能得到星星！", replay: "再玩一次", levels: "等級",
    slice: "點一下切開，或者整個用！", jam: "果泥會貼住東西！", taped: "貼了膠帶的東西不能移動！",
    gallery: '相簿', snap: '拍照', noShots: '玩的時候點一下相機，照片會保存在這裡！', sureShot: '刪除這張照片？', del: '刪除', noRoom: '空間不足，無法保存照片',
    play: '開始', critters: '動物', fruit: '水果', tea: '茶會', circus: '雜技團', moon: '月球', tip: '木板會傾斜：兩邊要平衡！', light: '重力很小：輕輕放！', drag: '把所有東西都放上來！', turn: '按住物品可以旋轉！', win: '平衡成功！', fresh: '新物品！', pick: '選一個',
    isNew: '新', done: '{room}完成！', shut: '先完成{room}！', next: '下一個', onward: '開始下一個', all: '全部平衡成功！', home: '首頁', settings: '設定', tune: '音樂', sounds: '音效', wipe: '全部重來', sure: '清除所有進度？', keep: '保留', level: '第 {n}/{all} 關', restart: '重新開始本關', close: '關閉', area: '桌子。把物品拖上去，別讓東西掉下來。按住物品可以旋轉。',
  },
};
// ?lang=de tries a language; otherwise the first one the player's browser asks for that we have
const wanted = [new URLSearchParams(location.search).get('lang'), ...(navigator.languages ?? [navigator.language])].filter(Boolean);
const ALSO = { no: 'nb', nn: 'nb', in: 'id' }, script = l => /^zh\b/i.test(l) ? /hant|tw|hk|mo/i.test(l) && !/hans/i.test(l) ? 'zh-TW' : 'zh-CN' : l;
export const lang = wanted.flatMap(l => [l, l.split('-')[0]].map(script)).map(l => ALSO[l] ?? l).find(l => l in TEXT) ?? 'en'; document.documentElement.lang = lang;
export const t = (key, put = {}) => (TEXT[lang][key] ?? TEXT.en[key]).replace(/\{(\w+)\}/g, (_, k) => put[k] ?? '');
export const word = (text, cls = '') => { const e = document.createElement('span'); e.className = 'word ' + cls; e.textContent = e.dataset.text = text; return e; };
// a longer translation gets smaller letters rather than running over its place; w in CSS pixels
export function fit(e, w) { e.style.fontSize = ''; const full = parseFloat(getComputedStyle(e).fontSize), now = Math.max(e.offsetWidth, e.scrollWidth); if (now > w) e.style.fontSize = Math.max(0.45, w / now * 0.99) * full + 'px'; }
// languages that Lilita One cannot write have a font of their own (index.html). Only the one that is needed is fetched; the title stays in Lilita One
const OWN = ['pl', 'tr', 'ru', 'ja', 'ko', 'zh-CN', 'zh-TW'].includes(lang);
export const fontReady = Promise.race([Promise.all([document.fonts.load('400 20px Lilita One', 'Play'), OWN ? document.fonts.load(`400 20px 'Words ${lang}'`, TEXT[lang].play) : 0]), new Promise(ok => setTimeout(ok, 6000))]).catch(() => {});
