// Every word of the game. To add a language, copy `en`, name it by its code, translate the right-hand sides, and run tools/make-fonts.py if it is not written in the letters of Lilita One.
// {n} and so on are filled in by the game. A line that is missing (daily piles and challenges, which are hidden) falls back to English.
// the version players see in the settings; tools/build-poki.sh names the zip after it
export const VERSION = '2.0';
export const TEXT = { en: {
    replay: "Play again", levels: "Levels",
    gallery: 'Gallery', snap: 'Take a photo', noShots: 'Tap the camera while you play. Your photos are kept here!', sureShot: 'Delete this photo?', del: 'Delete', noRoom: 'No room for more photos',
  title: 'Pile It Up!', play: 'Play', level: 'Level {n}/{all}', critters: 'Critters', fruit: 'Fruit', tea: 'Tea Party', circus: 'Circus', moon: 'Moon',
  daily: 'Daily', dares: 'Challenges', dareHint: 'Small tables, odd mixes', dareDone: '{n} of {all} done', nextDare: 'Next one', dayDone: 'Done for today!', tomorrow: 'A new pile tomorrow',
  tip: 'The plank tips: weigh both sides!', light: 'Low gravity: easy does it!',
  drag: 'Move left and right!', turn: 'Tap to rotate it!', release: 'Let go to drop it!', letgo: 'Tap to drop it!', slice: "Tap to slice, or keep it whole!", jam: "Jam is sticky!", taped: "Taped objects can't be moved!", win: 'Balanced!', fresh: 'New item!', pick: 'Pick one', isNew: 'NEW', done: '{room} complete!', shut: 'Finish {room} first!', next: 'Next', onward: 'Play Next', all: 'You balanced everything!', home: 'Home',
  settings: 'Settings', tune: 'Music', sounds: 'Sounds', restart: 'Start this level again', prev: 'Previous', more: 'Next', close: 'Close',
  wipe: 'Reset game', sure: 'Lose all progress?', keep: 'Keep it',
},
  'de': {
    replay: "Nochmal", levels: "Level",
    slice: "Tippe zum Schneiden oder lass es ganz!", jam: "Marmelade klebt!", taped: "Festgeklebtes bleibt, wo es ist!",
    gallery: 'Galerie', snap: 'Foto machen', noShots: 'Tippe beim Spielen auf die Kamera. Hier landen deine Fotos!', sureShot: 'Dieses Foto löschen?', del: 'Löschen', noRoom: 'Kein Platz für weitere Fotos',
    play: 'Spielen', critters: 'Tiere', fruit: 'Obst', tea: 'Teeparty', circus: 'Zirkus', moon: 'Mond', tip: 'Das Brett kippt: beide Seiten beladen!', light: 'Wenig Schwerkraft: ganz sachte!', drag: 'Nach links und rechts!', turn: 'Tippe, um es zu drehen!', release: 'Lass los, dann fällt es!', letgo: 'Tippe, um es fallen zu lassen!', win: 'Geschafft!', fresh: 'Neues Teil!', pick: 'Such dir eins aus',
    isNew: 'NEU', done: '{room} geschafft!', shut: 'Erst {room} schaffen!', next: 'Nächstes', onward: 'Weiterspielen', all: 'Du hast alles gestapelt!', home: 'Start', settings: 'Einstellungen', tune: 'Musik', sounds: 'Töne', wipe: 'Zurücksetzen', sure: 'Fortschritt löschen?', keep: 'Behalten', level: 'Level {n}/{all}', restart: 'Level neu starten', close: 'Schließen',
  },
  'fr': {
    replay: "Rejouer", levels: "Niveaux",
    slice: "Touche pour couper, ou garde-le entier !", jam: "La confiture, ça colle !", taped: "Les objets scotchés ne bougent pas !",
    gallery: 'Galerie', snap: 'Prendre une photo', noShots: 'Touche l’appareil photo en jouant. Tes photos seront gardées ici\u00a0!', sureShot: 'Supprimer cette photo\u00a0?', del: 'Supprimer', noRoom: 'Plus de place pour les photos',
    play: 'Jouer', critters: 'Animaux', fruit: 'Fruits', tea: 'Goûter', circus: 'Cirque', moon: 'Lune', tip: 'La planche bascule\u00a0: charge les deux côtés\u00a0!', light: 'Faible gravité\u00a0: tout en douceur\u00a0!', drag: 'Va à gauche et à droite\u00a0!', turn: 'Touche pour tourner\u00a0!', release: 'Lâche pour faire tomber\u00a0!', letgo: 'Touche pour lâcher\u00a0!', win: 'En équilibre\u00a0!', fresh: 'Nouvel objet\u00a0!', pick: 'Choisis-en un',
    isNew: 'NEUF', done: '{room}\u00a0: terminé\u00a0!', shut: 'Termine d’abord\u00a0: {room}', next: 'Suivant', onward: 'Continuer', all: 'Tout tient en équilibre\u00a0!', home: 'Accueil', settings: 'Réglages', tune: 'Musique', sounds: 'Sons', wipe: 'Réinitialiser', sure: 'Effacer la progression\u00a0?', keep: 'Garder', level: 'Niveau {n}/{all}', restart: 'Recommencer ce niveau', close: 'Fermer',
  },
  'es': {
    replay: "Repetir", levels: "Niveles",
    slice: "¡Toca para cortar o déjalo entero!", jam: "¡La mermelada es pegajosa!", taped: "¡Lo pegado con cinta no se mueve!",
    gallery: 'Galería', snap: 'Hacer una foto', noShots: 'Toca la cámara mientras juegas. ¡Tus fotos se guardan aquí!', sureShot: '¿Borrar esta foto?', del: 'Borrar', noRoom: 'No queda espacio para más fotos',
    play: 'Jugar', critters: 'Animales', fruit: 'Frutas', tea: 'Merienda', circus: 'Circo', moon: 'Luna', tip: 'La tabla se inclina: ¡equilibra los dos lados!', light: 'Poca gravedad: ¡con cuidado!', drag: '¡Mueve a los lados!', turn: '¡Toca para girar!', release: '¡Suelta para que caiga!', letgo: '¡Toca para soltar!', win: '¡En equilibrio!', fresh: '¡Nuevo objeto!', pick: 'Elige uno',
    isNew: 'NUEVO', done: '¡{room}: completado!', shut: 'Completa primero: {room}', next: 'Siguiente', onward: 'Seguir jugando', all: '¡Lo has equilibrado todo!', home: 'Inicio', settings: 'Ajustes', tune: 'Música', sounds: 'Sonidos', wipe: 'Reiniciar juego', sure: '¿Borrar el progreso?', keep: 'Conservar', level: 'Nivel {n}/{all}', restart: 'Reiniciar este nivel', close: 'Cerrar',
  },
  'pt': {
    replay: "Repetir", levels: "Níveis",
    slice: "Toque para cortar ou deixe inteiro!", jam: "Geleia gruda!", taped: "Objetos colados com fita não se movem!",
    gallery: 'Galeria', snap: 'Tirar uma foto', noShots: 'Toque na câmera enquanto joga. Suas fotos ficam guardadas aqui!', sureShot: 'Apagar esta foto?', del: 'Apagar', noRoom: 'Sem espaço para mais fotos',
    play: 'Jogar', critters: 'Animais', fruit: 'Frutas', tea: 'Hora do chá', circus: 'Circo', moon: 'Lua', tip: 'A tábua inclina: equilibre os dois lados!', light: 'Pouca gravidade: vá com calma!', drag: 'Mova para os lados!', turn: 'Toque para girar!', release: 'Solte para deixar cair!', letgo: 'Toque para soltar!', win: 'Equilibrado!', fresh: 'Novo item!', pick: 'Escolha um',
    isNew: 'NOVO', done: '{room}: completo!', shut: 'Complete primeiro: {room}', next: 'Próximo', onward: 'Continuar', all: 'Você equilibrou tudo!', home: 'Início', settings: 'Ajustes', tune: 'Música', sounds: 'Sons', wipe: 'Reiniciar jogo', sure: 'Apagar o progresso?', keep: 'Manter', level: 'Nível {n}/{all}', restart: 'Reiniciar este nível', close: 'Fechar',
  },
  'it': {
    replay: "Rigioca", levels: "Livelli",
    slice: "Tocca per tagliare o lascia intero!", jam: "La marmellata è appiccicosa!", taped: "Gli oggetti con il nastro non si spostano!",
    gallery: 'Galleria', snap: 'Scatta una foto', noShots: 'Tocca la fotocamera mentre giochi. Le tue foto restano qui!', sureShot: 'Eliminare questa foto?', del: 'Elimina', noRoom: 'Non c’è più spazio per le foto',
    play: 'Gioca', critters: 'Animali', fruit: 'Frutta', tea: 'Ora del tè', circus: 'Circo', moon: 'Luna', tip: 'L’asse si inclina: bilancia i due lati!', light: 'Poca gravità: fai piano!', drag: 'Muovi a destra e sinistra!', turn: 'Tocca per girare!', release: 'Lascia andare per farlo cadere!', letgo: 'Tocca per lasciarlo cadere!', win: 'In equilibrio!', fresh: 'Nuovo oggetto!', pick: 'Scegline uno',
    isNew: 'NUOVO', done: '{room}: completato!', shut: 'Prima completa: {room}', next: 'Prossimo', onward: 'Continua', all: 'Hai messo tutto in equilibrio!', home: 'Home', settings: 'Impostazioni', tune: 'Musica', sounds: 'Suoni', wipe: 'Azzera il gioco', sure: 'Cancellare i progressi?', keep: 'Mantieni', level: 'Livello {n}/{all}', restart: 'Ricomincia il livello', close: 'Chiudi',
  },
  'nl': {
    replay: "Opnieuw", levels: "Levels",
    slice: "Tik om te snijden, of laat het heel!", jam: "Jam plakt!", taped: "Vastgeplakte dingen blijven staan!",
    gallery: 'Galerij', snap: 'Maak een foto', noShots: 'Tik tijdens het spelen op de camera. Hier worden je foto’s bewaard!', sureShot: 'Deze foto verwijderen?', del: 'Verwijderen', noRoom: 'Geen ruimte voor meer foto’s',
    play: 'Spelen', critters: 'Dieren', fruit: 'Fruit', tea: 'Theekrans', circus: 'Circus', moon: 'Maan', tip: 'De plank kantelt: belast beide kanten!', light: 'Weinig zwaartekracht: rustig aan!', drag: 'Schuif heen en weer!', turn: 'Tik om te draaien!', release: 'Laat los om te laten vallen!', letgo: 'Tik om het te laten vallen!', win: 'In balans!', fresh: 'Iets nieuws!', pick: 'Kies er één',
    isNew: 'NIEUW', done: '{room} voltooid!', shut: 'Voltooi eerst {room}!', next: 'Volgende', onward: 'Speel verder', all: 'Alles is in balans!', home: 'Home', settings: 'Instellingen', tune: 'Muziek', sounds: 'Geluiden', wipe: 'Spel wissen', sure: 'Alle voortgang wissen?', keep: 'Bewaren', level: 'Level {n}/{all}', restart: 'Level opnieuw starten', close: 'Sluiten',
  },
  'pl': {
    replay: "Zagraj znów", levels: "Poziomy",
    slice: "Stuknij, by przekroić, lub zostaw!", jam: "Dżem się klei!", taped: "Przyklejonych rzeczy nie da się ruszyć!",
    gallery: 'Galeria', snap: 'Zrób zdjęcie', noShots: 'Dotknij aparatu podczas gry. Tutaj znajdziesz swoje zdjęcia!', sureShot: 'Usunąć to zdjęcie?', del: 'Usuń', noRoom: 'Brak miejsca na zdjęcia',
    play: 'Graj', critters: 'Zwierzęta', fruit: 'Owoce', tea: 'Herbatka', circus: 'Cyrk', moon: 'Księżyc', tip: 'Deska się przechyla: obciąż obie strony!', light: 'Słaba grawitacja: delikatnie!', drag: 'Ruszaj w lewo i w prawo!', turn: 'Stuknij, by obrócić!', release: 'Puść, by upuścić!', letgo: 'Stuknij, by upuścić!', win: 'Równowaga!', fresh: 'Nowy przedmiot!', pick: 'Wybierz jeden',
    isNew: 'NOWE', done: '{room}: ukończone!', shut: 'Najpierw ukończ: {room}', next: 'Następny', onward: 'Graj dalej', all: 'Wszystko w równowadze!', home: 'Start', settings: 'Ustawienia', tune: 'Muzyka', sounds: 'Dźwięki', wipe: 'Zresetuj grę', sure: 'Usunąć postępy?', keep: 'Zachowaj', level: 'Poziom {n}/{all}', restart: 'Zacznij poziom od nowa', close: 'Zamknij',
  },
  'tr': {
    replay: "Tekrar oyna", levels: "Seviyeler",
    slice: "Kesmek için dokun ya da bütün bırak!", jam: "Reçel yapışır!", taped: "Bantlı nesneler yerinden oynamaz!",
    gallery: 'Galeri', snap: 'Fotoğraf çek', noShots: 'Oynarken kameraya dokun. Fotoğrafların burada saklanır!', sureShot: 'Bu fotoğraf silinsin mi?', del: 'Sil', noRoom: 'Yeni fotoğraf için yer yok',
    play: 'Oyna', critters: 'Hayvanlar', fruit: 'Meyveler', tea: 'Çay Partisi', circus: 'Sirk', moon: 'Ay', tip: 'Tahta devrilir: iki yanı dengele!', light: 'Düşük yer çekimi: yavaş yavaş!', drag: 'Sağa sola kaydır!', turn: 'Döndürmek için dokun!', release: 'Bırakınca düşer!', letgo: 'Bırakmak için dokun!', win: 'Dengede!', fresh: 'Yeni eşya!', pick: 'Birini seç',
    isNew: 'YENİ', done: '{room} tamamlandı!', shut: 'Önce bitir: {room}', next: 'Sıradaki', onward: 'Devam et', all: 'Her şeyi dengeledin!', home: 'Ana sayfa', settings: 'Ayarlar', tune: 'Müzik', sounds: 'Sesler', wipe: 'Oyunu sıfırla', sure: 'İlerleme silinsin mi?', keep: 'Kalsın', level: 'Bölüm {n}/{all}', restart: 'Bölümü yeniden başlat', close: 'Kapat',
  },
  'sv': {
    replay: "Spela igen", levels: "Nivåer",
    slice: "Tryck för att skära, eller låt den vara hel!", jam: "Sylt är kladdigt!", taped: "Fasttejpade saker går inte att flytta!",
    gallery: 'Galleri', snap: 'Ta ett foto', noShots: 'Tryck på kameran när du spelar. Dina foton sparas här!', sureShot: 'Ta bort fotot?', del: 'Ta bort', noRoom: 'Ingen plats för fler foton',
    play: 'Spela', critters: 'Djur', fruit: 'Frukt', tea: 'Tekalas', circus: 'Cirkus', moon: 'Måne', tip: 'Plankan tippar: lägg vikt på båda sidor!', light: 'Svag gravitation: ta det lugnt!', drag: 'Dra åt sidorna!', turn: 'Tryck för att vrida!', release: 'Släpp så faller den!', letgo: 'Tryck för att släppa!', win: 'I balans!', fresh: 'Ny sak!', pick: 'Välj en',
    isNew: 'NY', done: '{room} klart!', shut: 'Klara {room} först!', next: 'Nästa', onward: 'Spela vidare', all: 'Allt är i balans!', home: 'Hem', settings: 'Inställningar', tune: 'Musik', sounds: 'Ljud', wipe: 'Nollställ spelet', sure: 'Radera alla framsteg?', keep: 'Behåll', level: 'Nivå {n}/{all}', restart: 'Börja om nivån', close: 'Stäng',
  },
  'da': {
    replay: "Spil igen", levels: "Baner",
    slice: "Tryk for at skære, eller lad den være hel!", jam: "Syltetøj klistrer!", taped: "Fasttapede ting kan ikke flyttes!",
    gallery: 'Galleri', snap: 'Tag et foto', noShots: 'Tryk på kameraet, mens du spiller. Dine fotos gemmes her!', sureShot: 'Slet dette foto?', del: 'Slet', noRoom: 'Ikke plads til flere fotos',
    play: 'Spil', critters: 'Dyr', fruit: 'Frugt', tea: 'Teselskab', circus: 'Cirkus', moon: 'Måne', tip: 'Planken vipper: læg vægt på begge sider!', light: 'Lav tyngdekraft: tag det roligt!', drag: 'Træk til siderne!', turn: 'Tryk for at dreje!', release: 'Slip, så falder den!', letgo: 'Tryk for at slippe!', win: 'I balance!', fresh: 'Ny ting!', pick: 'Vælg en',
    isNew: 'NY', done: '{room} klaret!', shut: 'Klar {room} først!', next: 'Næste', onward: 'Spil videre', all: 'Alt er i balance!', home: 'Hjem', settings: 'Indstillinger', tune: 'Musik', sounds: 'Lyde', wipe: 'Nulstil spillet', sure: 'Slet alle fremskridt?', keep: 'Behold', level: 'Bane {n}/{all}', restart: 'Start banen forfra', close: 'Luk',
  },
  'nb': {
    replay: "Spill igjen", levels: "Nivåer",
    slice: "Trykk for å skjære, eller la den være hel!", jam: "Syltetøy klistrer!", taped: "Fastteipede ting kan ikke flyttes!",
    gallery: 'Galleri', snap: 'Ta et bilde', noShots: 'Trykk på kameraet mens du spiller. Bildene dine lagres her!', sureShot: 'Slette dette bildet?', del: 'Slett', noRoom: 'Ikke plass til flere bilder',
    play: 'Spill', critters: 'Dyr', fruit: 'Frukt', tea: 'Teselskap', circus: 'Sirkus', moon: 'Måne', tip: 'Planken vipper: legg vekt på begge sider!', light: 'Lav tyngdekraft: ta det rolig!', drag: 'Dra til sidene!', turn: 'Trykk for å snu!', release: 'Slipp, så faller den!', letgo: 'Trykk for å slippe!', win: 'I balanse!', fresh: 'Ny ting!', pick: 'Velg en',
    isNew: 'NY', done: '{room} fullført!', shut: 'Fullfør {room} først!', next: 'Neste', onward: 'Spill videre', all: 'Alt er i balanse!', home: 'Hjem', settings: 'Innstillinger', tune: 'Musikk', sounds: 'Lyder', wipe: 'Nullstill spillet', sure: 'Slette all framgang?', keep: 'Behold', level: 'Nivå {n}/{all}', restart: 'Start nivået på nytt', close: 'Lukk',
  },
  'id': {
    replay: "Main lagi", levels: "Level",
    slice: "Ketuk untuk memotong, atau biarkan utuh!", jam: "Selai itu lengket!", taped: "Benda yang diselotip tidak bisa dipindah!",
    gallery: 'Galeri', snap: 'Ambil foto', noShots: 'Ketuk kamera saat bermain. Fotomu disimpan di sini!', sureShot: 'Hapus foto ini?', del: 'Hapus', noRoom: 'Tidak ada ruang untuk foto lagi',
    play: 'Main', critters: 'Hewan', fruit: 'Buah', tea: 'Pesta Teh', circus: 'Sirkus', moon: 'Bulan', tip: 'Papannya miring: seimbangkan kedua sisi!', light: 'Gravitasi rendah: pelan-pelan!', drag: 'Geser kiri dan kanan!', turn: 'Ketuk untuk memutar!', release: 'Lepaskan untuk menjatuhkan!', letgo: 'Ketuk untuk menjatuhkan!', win: 'Seimbang!', fresh: 'Benda baru!', pick: 'Pilih satu',
    isNew: 'BARU', done: '{room} selesai!', shut: 'Selesaikan {room} dulu!', next: 'Berikutnya', onward: 'Lanjut main', all: 'Semuanya seimbang!', home: 'Beranda', settings: 'Pengaturan', tune: 'Musik', sounds: 'Suara', wipe: 'Atur ulang game', sure: 'Hapus semua progres?', keep: 'Simpan', level: 'Level {n}/{all}', restart: 'Ulangi level ini', close: 'Tutup',
  },
  'ru': {
    replay: "Ещё раз", levels: "Уровни",
    slice: "Нажми и разрежь или оставь целым!", jam: "Варенье липкое!", taped: "Приклеенное скотчем не сдвинуть!",
    gallery: 'Галерея', snap: 'Сделать фото', noShots: 'Нажимай на камеру во время игры. Твои фото хранятся здесь!', sureShot: 'Удалить это фото?', del: 'Удалить', noRoom: 'Нет места для новых фото',
    play: 'Играть', critters: 'Зверята', fruit: 'Фрукты', tea: 'Чаепитие', circus: 'Цирк', moon: 'Луна', tip: 'Доска качается: нагрузи обе стороны!', light: 'Слабая гравитация: осторожно!', drag: 'Двигай влево и вправо!', turn: 'Нажми, чтобы повернуть!', release: 'Отпусти, чтобы бросить!', letgo: 'Нажми, чтобы бросить!', win: 'Равновесие!', fresh: 'Новый предмет!', pick: 'Выбери один',
    isNew: 'НОВОЕ', done: '{room}: пройдено!', shut: 'Сначала пройди: {room}', next: 'Далее', onward: 'Дальше', all: 'Всё в равновесии!', home: 'Домой', settings: 'Настройки', tune: 'Музыка', sounds: 'Звуки', wipe: 'Сбросить игру', sure: 'Удалить весь прогресс?', keep: 'Оставить', level: 'Уровень {n}/{all}', restart: 'Начать уровень заново', close: 'Закрыть',
  },
  'ja': {
    replay: "もう一度", levels: "レベル",
    slice: "タップで切る？そのままでもOK！", jam: "ジャムはくっつくよ！", taped: "テープでとめたものは動かせないよ！",
    gallery: 'アルバム', snap: '写真をとる', noShots: 'プレイ中にカメラをタップしよう。写真はここに保存されるよ！', sureShot: 'この写真を消しますか？', del: '消す', noRoom: '写真を保存する空きがありません',
    play: 'プレイ', critters: 'どうぶつ', fruit: 'フルーツ', tea: 'お茶会', circus: 'サーカス', moon: '月', tip: '板がかたむくよ:左右のバランスを！', light: '重力が弱いよ:そっと置こう！', drag: '左右にうごかそう！', turn: 'タップでまわそう！', release: 'はなすと落ちるよ！', letgo: 'タップで落とそう！', win: 'バランス成功！', fresh: '新アイテム！', pick: 'ひとつ選んでね',
    isNew: '新登場', done: '{room} クリア！', shut: '先に「{room}」をクリア！', next: '次', onward: '次をプレイ', all: 'ぜんぶ積み上げた！', home: 'ホーム', settings: '設定', tune: '音楽', sounds: '効果音', wipe: 'リセット', sure: 'データを消しますか？', keep: '消さない', level: 'レベル {n}/{all}', restart: 'このレベルをやり直す', close: '閉じる',
  },
  'ko': {
    replay: "다시 하기", levels: "레벨",
    slice: "탭해서 자르거나 통째로 써요!", jam: "잼은 끈적끈적해요!", taped: "테이프로 붙인 물건은 옮길 수 없어요!",
    gallery: '갤러리', snap: '사진 찍기', noShots: '플레이 중에 카메라를 눌러 보세요. 사진이 여기에 저장돼요!', sureShot: '이 사진을 지울까요?', del: '지우기', noRoom: '사진을 저장할 공간이 없어요',
    play: '플레이', critters: '동물', fruit: '과일', tea: '티 파티', circus: '서커스', moon: '달', tip: '판이 기울어요: 양쪽 균형을 맞추세요!', light: '중력이 약해요: 살살 놓으세요!', drag: '좌우로 움직여요!', turn: '톡 눌러 돌려요!', release: '손을 떼면 떨어져요!', letgo: '톡 눌러 떨어뜨려요!', win: '균형 성공!', fresh: '새 아이템!', pick: '하나를 고르세요',
    isNew: '신규', done: '{room} 완료!', shut: '먼저 완료하세요: {room}', next: '다음', onward: '다음 플레이', all: '모두 쌓았어요!', home: '홈', settings: '설정', tune: '음악', sounds: '효과음', wipe: '게임 초기화', sure: '진행 상황을 지울까요?', keep: '유지하기', level: '레벨 {n}/{all}', restart: '이 레벨 다시 시작', close: '닫기',
  },
  'zh-CN': {
    replay: "再玩一次", levels: "关卡",
    slice: "点一下切开，或者整个用！", jam: "果酱粘粘的！", taped: "贴了胶带的东西不能移动！",
    gallery: '相册', snap: '拍照', noShots: '游戏时点一下相机，照片会保存在这里！', sureShot: '删除这张照片？', del: '删除', noRoom: '没有空间保存更多照片',
    play: '开始', critters: '动物', fruit: '水果', tea: '茶会', circus: '马戏团', moon: '月球', tip: '木板会倾斜：两边要平衡！', light: '重力很小：轻轻放！', drag: '左右移动！', turn: '点一下就能转动！', release: '松手就会落下！', letgo: '点一下就能放下！', win: '平衡成功！', fresh: '新物品！', pick: '选一个',
    isNew: '新', done: '{room}完成！', shut: '先完成{room}！', next: '下一个', onward: '开始下一个', all: '全部平衡成功！', home: '主页', settings: '设置', tune: '音乐', sounds: '音效', wipe: '重置游戏', sure: '清除所有进度？', keep: '保留', level: '第 {n}/{all} 关', restart: '重新开始本关', close: '关闭',
  },
  'zh-TW': {
    replay: "再玩一次", levels: "等級",
    slice: "點一下切開，或者整個用！", jam: "果泥會貼住東西！", taped: "貼了膠帶的東西不能移動！",
    gallery: '相簿', snap: '拍照', noShots: '玩的時候點一下相機，照片會保存在這裡！', sureShot: '刪除這張照片？', del: '刪除', noRoom: '空間不足，無法保存照片',
    play: '開始', critters: '動物', fruit: '水果', tea: '茶會', circus: '雜技團', moon: '月球', tip: '木板會傾斜：兩邊要平衡！', light: '重力很小：輕輕放！', drag: '左右移動！', turn: '點一下就能轉動！', release: '鬆手就會落下！', letgo: '點一下就能放下！', win: '平衡成功！', fresh: '新物品！', pick: '選一個',
    isNew: '新', done: '{room}完成！', shut: '先完成{room}！', next: '下一個', onward: '開始下一個', all: '全部平衡成功！', home: '首頁', settings: '設定', tune: '音樂', sounds: '音效', wipe: '全部重來', sure: '清除所有進度？', keep: '保留', level: '第 {n}/{all} 關', restart: '重新開始本關', close: '關閉',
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
