"use client";
import { useEffect, useState } from "react";

interface Blank {
  solved: boolean;
  answer: string;
  emoji: string;
}

interface Phrase {
  id: number;
  words: (string | Blank)[];
  hint: string;
  onBlankPress: (phraseId: number, blankIndex: number) => boolean;
}

interface EmojiGame {
  phrases: Phrase[];
  emoji_bank: string[];
}

const isBlank = (word: string | Blank) => {
  return typeof word !== "string";
};

export default function Home() {
  const [game, setGame] = useState<EmojiGame>({
    phrases: [],
    emoji_bank: [],
  });

  useEffect(() => {
    const fetchGameOfTheDay = async () => {
      const today = new Date();
      const formattedDate = today.toISOString().slice(0, 10);

      // TODO: Remove in prod
      // const formattedDate = "2025-08-28";

      const file = await fetch(`/games/${formattedDate}.json`);
      const json = await file.json();

      return json;
    };

    const collectEmojis = async () => {
      const json = await fetchGameOfTheDay();
      const emojiBank: string[] = [];

      json.forEach((phrase: Phrase) => {
        phrase.words.forEach((word) => {
          if (isBlank(word)) {
            emojiBank.push((word as Blank).emoji);
          }
        });
      });

      json.phrases = json;
      json.emoji_bank = emojiBank;

      setGame(json);
    };

    collectEmojis();
  }, []);

  useEffect(() => {
    if (!game.phrases.length) return;

    const shuffle = (array: any) => {
      let currentIndex = array.length;

      while (currentIndex != 0) {
        let randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        [array[currentIndex], array[randomIndex]] = [
          array[randomIndex],
          array[currentIndex],
        ];
      }

      return array;
    };

    setGame((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        emoji_bank: shuffle(game.emoji_bank),
      };
    });
  }, [game.phrases]);

  const [activeSelection, setActiveSelection] = useState("");
  const [moves, setMoves] = useState(0);

  const scoringEmojiFaces = [
    { label: "Flawless!", emoji: "🤯" },
    { label: "Amazing!", emoji: "🤩" },
    { label: "Nicely done!", emoji: "🥳" },
    { label: "Not bad!", emoji: "🙂" },
  ];

  const [activeFace, setActiveFace] = useState("😀");

  const updateFace = (face: string, temporary: boolean = true) => {
    if (temporary) {
      setActiveFace(face);
      setTimeout(() => setActiveFace("😀"), 2000);
    } else {
      setTimeout(() => setActiveFace(face), 2000);
    }
  };

  const verifySelection = (phraseId: number, blankIndex: number) => {
    if (!game.phrases.length) return false;

    if (!activeSelection) {
      updateFace("🤔");
      return false;
    }

    setMoves((m) => m + 1);

    const phrase = game.phrases[phraseId - 1];
    const blank = phrase.words[blankIndex] as Blank;
    if (blank.emoji !== activeSelection) {
      updateFace("🤔");
      return false;
    }

    setGame((prevGame) => ({
      ...prevGame,
      phrases: prevGame.phrases.map((p) => {
        if (p.id === phrase.id) {
          (p.words[blankIndex] as Blank).solved = true;
        }
        return p;
      }),
    }));

    removeEmoji(blank.emoji);

    updateFace("😁");
    return true;
  };

  const removeEmoji = (emoji: string) => {
    if (!game.phrases.length) return;

    setGame((prevGame) => ({
      ...prevGame,
      emoji_bank: prevGame.emoji_bank.filter((e) => e !== emoji),
    }));
  };

  const showingEmoijs = game?.emoji_bank.length > 0;
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (showingEmoijs || !game.phrases.length) return;

    if (moves === 6) {
      updateFace(scoringEmojiFaces[0].emoji, false);
      setLabel(scoringEmojiFaces[0].label);
    } else if (moves <= 8) {
      updateFace(scoringEmojiFaces[1].emoji, false);
      setLabel(scoringEmojiFaces[1].label);
    } else if (moves <= 10) {
      updateFace(scoringEmojiFaces[2].emoji, false);
      setLabel(scoringEmojiFaces[2].label);
    } else {
      updateFace(scoringEmojiFaces[3].emoji, false);
      setLabel(scoringEmojiFaces[3].label);
    }
  }, [showingEmoijs]);

  if (!game.phrases.length) return;

  return (
    <div className="w-screen h-screen flex items-center bg-slate-100 py-4">
      <div
        className={`flex items-center justify-center h-screen ${
          showingEmoijs ? "w-1/2" : "w-full"
        } transition-all duration-1000 delay-500 ease`}
      >
        <div
          className={`relative border-gray-300 bg-slate-300 border-6 rounded-[3rem] h-[95vh] w-[55vh]`}
        >
          <div className="relative border-slate-700 bg-slate-700 border-6 rounded-[2.8rem] h-full w-full">
            <div className="h-[32px] w-[3px] bg-slate-400 absolute -start-[14px] top-[72px] rounded-s-lg"></div>
            <div className="h-[46px] w-[3px] bg-slate-400 absolute -start-[14px] top-[124px] rounded-s-lg"></div>
            <div className="h-[46px] w-[3px] bg-slate-400 absolute -start-[14px] top-[178px] rounded-s-lg"></div>
            <div className="h-[64px] w-[3px] bg-slate-400 absolute -end-[14px] top-[142px] rounded-e-lg"></div>
            <div className="rounded-[2.6rem] overflow-hidden w-full h-full bg-slate-200 flex flex-col justify-between items-center">
              <div className="bg-amber-500/75 h-3/10 w-full absolute rounded-t-[2.6rem] flex flex-col items-center justify-center font-bold text-5xl">
                <div className="flex items-center justify-center size-12">
                  <span
                    className={`${
                      activeFace === "😀" ? "scale-100" : "scale-0"
                    } transition-transform duration-500 ease-bounce absolute`}
                  >
                    {activeFace}
                  </span>
                  <span
                    className={`${
                      activeFace !== "😀" ? "scale-100" : "scale-0"
                    } transition-transform duration-500 ease-bounce absolute`}
                  >
                    {activeFace}
                  </span>
                </div>
                <span className="text-base">
                  {`${moves} moves${label ? ` | ${label}` : ""}`}
                </span>
              </div>
              <div className="flex flex-col items-center justify-end gap-4 p-4 z-10 h-full">
                {game.phrases.map((phrase) => (
                  <Phrase
                    key={phrase.id}
                    words={phrase.words}
                    id={phrase.id}
                    hint={phrase.hint}
                    onBlankPress={verifySelection}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showingEmoijs && (
        <div className="flex items-center justify-center flex-grow h-screen">
          <div className="transition-all duration-500 ease-bounce grid grid-cols-2 w-1/2 gap-2">
            {game.emoji_bank.map((group, i) => (
              <div
                key={i}
                className={`flex items-center justify-center text-3xl p-4 rounded-full border-b-2 cursor-pointer hover:scale-105 active:scale-90 active:bg-emerald-200 transition-all duration-300 ease-bounce select-none ${
                  activeSelection === group
                    ? "bg-emerald-200 border-emerald-300"
                    : "bg-white border-neutral-300 hover:bg-emerald-100 hover:border-emerald-200"
                }`}
                onClick={() => setActiveSelection(group)}
              >
                {group}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Phrase({ words, hint, id, onBlankPress }: Phrase) {
  const blanks = words.filter((w) => isBlank(w)) as Blank[];
  const solved = blanks.filter((b) => b.solved).length === blanks.length;

  return (
    <div className="w-full flex flex-col items-center font-bold bg-white rounded-xl">
      <div className="flex items-center justify-center py-4 px-2 gap-2 flex-wrap text-xl tracking-[.15em]">
        {words.map((word, i) =>
          !isBlank(word) ? (
            <h1 key={i}>{word}</h1>
          ) : (
            <BlankHolder
              key={i}
              word={word as Blank}
              id={id}
              index={i}
              onPress={onBlankPress}
            />
          )
        )}
      </div>
      <div
        className={`w-full flex items-center justify-center border-t border-t-neutral-300 text-xs tracking-normal py-2`}
      >
        <div className="flex flex-col items-center justify-center w-fit h-full px-2">
          <span className="select-none h-0 text-transparent">{hint}</span>
          <div className="flex items-center justify-center w-full h-full">
            <div
              className={`flex items-center justify-center bg-neutral-200/55 px-2 py-0.5 rounded-full transition-all duration-500 delay-500 ${
                solved ? "flex-grow" : "flex-grow-0"
              } h-full`}
            >
              <span>
                {hint.split(" ").slice(0, 3).join(" ")}{" "}
                <span
                  className={`${
                    solved ? "text-[0px]" : ""
                  } transition-all duration-500 ease-bounce`}
                >
                  ...
                </span>
                <span
                  className={`${
                    solved ? "" : "text-[0px]"
                  } transition-all duration-500 ease-bounce delay-500`}
                >
                  {hint.split(" ").slice(3).join(" ")}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BlankHolder({
  word,
  id,
  index,
  onPress,
}: {
  word: Blank;
  id: number;
  index: number;
  onPress: (phraseId: number, blankIndex: number) => boolean;
}) {
  const [correct, setCorrect] = useState(true);

  return (
    <div
      className={`relative border px-1.5 pb-0.5 rounded-xl flex gap-1 ${
        word.solved
          ? "border-transparent bg-amber-400/50"
          : !correct
          ? "border-neutral-300 bg-red-300 animate-wiggle hover:border-transparent cursor-pointer transition-all duration-300"
          : "border-neutral-300 hover:bg-amber-400 hover:border-transparent cursor-pointer transition-colors duration-300"
      }`}
      onClick={() => {
        if (word.solved) return;
        const result = onPress(id, index);
        setCorrect(result);
        setTimeout(() => setCorrect(true), 1000);
      }}
    >
      {word.answer.split("").map((letter, i) => (
        <div
          key={i}
          className={`w-4 relative flex justify-center ${
            word.solved ? "" : "text-transparent select-none"
          }`}
        >
          <span
            className={`transition-transform duration-500 ease-bounce translate-x-0.5 ${
              word.solved ? "scale-100" : "scale-0"
            }`}
          >
            {letter}
          </span>
          <div className="bg-black h-1 w-full rounded-full absolute bottom-0"></div>
        </div>
      ))}
      <span
        className={`shadow-sm absolute top-0 right-0 translate-x-3 -translate-y-5 text-sm p-0.5 rounded-full bg-white border border-amber-400 tracking-normal transition-transform duration-500 delay-500 ease-bounce ${
          word.solved ? "scale-100" : "scale-0"
        }`}
      >
        {word.emoji}
      </span>
    </div>
  );
}
