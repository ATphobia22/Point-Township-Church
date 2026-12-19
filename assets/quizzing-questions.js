"use strict";
/* Original church-created practice material for the Gospel of John (2026-27).
   Written from scratch in paraphrase with chapter/verse references.
   NOT official district questions; no copied quiz banks or copyrighted text. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.QuizData = api;
})(typeof self !== "undefined" ? self : this, function () {
  const CHAPTERS = [
    [1,"The Word becomes flesh","Jesus is introduced as the eternal Word; John the Baptist points to him and the first disciples follow.","Who is Jesus before his ministry begins?"],
    [2,"Water into wine; temple cleansed","At Cana Jesus turns water into wine; in Jerusalem he drives commerce from the temple courts.","What do these two scenes reveal about Jesus' authority?"],
    [3,"Nicodemus and new birth","A night conversation about being born again, God's love for the world, and belief in the Son.","Why does Jesus use birth language with Nicodemus?"],
    [4,"The Samaritan woman","Jesus offers living water at Jacob's well and heals an official's son from a distance.","How does Jesus cross social boundaries here?"],
    [5,"Healing at Bethesda","Jesus heals a man ill for decades on the Sabbath and teaches about the Son's authority.","Why did Sabbath healing create conflict?"],
    [6,"Bread of life","Jesus feeds a large crowd, walks on water, and teaches that he is the bread of life.","What were the crowd seeking, and what did Jesus offer?"],
    [7,"Teaching at the festival","During the Festival of Tabernacles Jesus teaches openly while leaders debate arresting him.","Why were opinions about Jesus divided?"],
    [8,"Light of the world","Jesus shows mercy to a woman accused of adultery and calls himself the light of the world.","How do mercy and truth work together here?"],
    [9,"A man born blind sees","Jesus heals a man born blind; the man grows bolder while leaders refuse to see.","Who truly sees, and who remains blind?"],
    [10,"The good shepherd","Jesus contrasts the good shepherd who lays down his life with hired hands and thieves.","What marks the shepherd's care for the sheep?"],
    [11,"Lazarus raised","Jesus weeps with Martha and Mary, then calls Lazarus out of the tomb.","What does this sign say about resurrection and life?"],
    [12,"Anointing and entry","Mary anoints Jesus, crowds welcome him into Jerusalem, and he speaks of his coming hour.","Why does Jesus link glory with a seed dying?"],
    [13,"Feet washed; new command","Jesus washes the disciples' feet and commands them to love one another.","How does foot-washing redefine greatness?"],
    [14,"The way, truth, and life","Jesus comforts troubled disciples and promises the Holy Spirit, the Advocate.","What comfort does Jesus give before the cross?"],
    [15,"The true vine","Disciples are branches called to remain in Jesus and bear fruit in love.","What does remaining in Jesus look like daily?"],
    [16,"The Spirit and sorrow turned to joy","Jesus prepares disciples for grief, the Spirit's guidance, and peace in trouble.","How can sorrow turn to joy?"],
    [17,"Jesus prays","Jesus prays for himself, his disciples, and all future believers to be one.","What does Jesus ask for his followers?"],
    [18,"Arrest and trials","Jesus is arrested, Peter denies him, and Pilate questions him about kingship and truth.","How does Jesus respond under pressure?"],
    [19,"Crucifixion and burial","Jesus is crucified, dies, and is buried in a new tomb by Joseph and Nicodemus.","What details show Jesus in control even in death?"],
    [20,"Resurrection appearances","Mary Magdalene, the disciples, and Thomas encounter the risen Jesus.","How does Jesus meet doubt and grief?"],
    [21,"Breakfast and restoration","The risen Jesus feeds the disciples, restores Peter, and says, follow me.","How is Peter restored for service?"]
  ].map(([chapter,title,summary,prompt])=>({chapter,title,summary,prompt,reference:"John "+chapter}));

  // [chapter, reference, topic, difficulty, type, prompt, choicesOrAccepted, correctIndexOrBoolean, explanation]
  const RAW = [
    [1,"John 1:1-14","identity","foundation","multiple-choice","How does John's opening describe Jesus before his birth in the story?",["A created angel","The Word who was with God and was God","A Roman ruler","Only a prophet"],1,"John presents Jesus as the eternal Word who became flesh."],
    [1,"John 1:29-42","discipleship","foundation","short-answer","Who pointed two of his own followers toward Jesus, calling him the Lamb of God?",["John the Baptist","John"],null,"John the Baptist directed his disciples to Jesus."],
    [2,"John 2:1-11","signs","foundation","multiple-choice","At the wedding in Cana, what did Jesus turn into wine?",["Milk","Oil","Water in stone jars","Grape juice bought nearby"],2,"The servants filled stone jars with water, which became wine."],
    [2,"John 2:13-22","identity","growing","true-false","In the temple courts, Jesus objected to his Father's house being turned into a market.",null,true,"Jesus drove out sellers and money changers."],
    [3,"John 3:1-8","new-birth","foundation","multiple-choice","Who came to Jesus at night to ask about his teaching?",["Nicodemus","Pilate","Lazarus","Thomas"],0,"Nicodemus, a Pharisee and council member, visited at night."],
    [3,"John 3:16-17","love","foundation","short-answer","According to John 3, God gave his one and only Son because he so loved what?",["the world","world"],null,"God's love is directed to the world."],
    [4,"John 4:7-26","living-water","foundation","multiple-choice","What did Jesus offer the Samaritan woman at the well?",["A new well","Living water","A written law","Temple sacrifices"],1,"Jesus spoke of water that becomes a spring of eternal life."],
    [4,"John 4:46-54","signs","growing","true-false","Jesus healed the official's son only after traveling to the boy's bedside.",null,false,"Jesus spoke the word from Cana and the boy recovered."],
    [5,"John 5:1-9","healing","foundation","multiple-choice","How long had the man at the pool of Bethesda been ill?",["Seven days","One year","Thirty-eight years","Since childhood, exact years unstated"],2,"John says the man had been ill thirty-eight years."],
    [5,"John 5:16-30","identity","growing","short-answer","On what day of the week did the Bethesda healing cause controversy?",["the Sabbath","Sabbath"],null,"Leaders objected because the healing happened on the Sabbath."],
    [6,"John 6:1-14","signs","foundation","multiple-choice","What food did a boy provide before Jesus fed the large crowd?",["Five loaves and two fish","Seven loaves only","Manna","A basket of fruit"],0,"Andrew mentioned five barley loaves and two fish."],
    [6,"John 6:35","identity","foundation","short-answer","Jesus said, in paraphrase, 'I am the ___ of life.' Fill in the missing word.",["bread"],null,"Jesus identifies himself as the bread of life."],
    [7,"John 7:37-39","holy-spirit","growing","multiple-choice","At the festival, Jesus invited thirsty people to come to him and drink, pointing to whom?",["The temple priests","The Holy Spirit believers would receive","The river Jordan only","John the Baptist"],1,"John explains Jesus was speaking about the Spirit."],
    [7,"John 7:25-31","identity","growing","true-false","Everyone in Jerusalem agreed about who Jesus was during the festival.",null,false,"The crowd and leaders were sharply divided."],
    [8,"John 8:1-11","mercy","foundation","multiple-choice","When accusers brought a woman to Jesus, what did he invite the sinless person to do first?",["Leave quietly","Throw the first stone","Call the council","Forgive her publicly"],1,"No accuser remained to condemn her."],
    [8,"John 8:12","identity","foundation","short-answer","Jesus called himself the ___ of the world. Fill in the missing word.",["light"],null,"Whoever follows him will not walk in darkness."],
    [9,"John 9:1-7","healing","foundation","multiple-choice","What did Jesus put on the blind man's eyes before sending him to wash?",["Oil","Mud made with saliva","Ash","A cloth"],1,"The man washed in Siloam and came back seeing."],
    [9,"John 9:35-41","faith","growing","true-false","The healed man eventually confessed belief and worshiped Jesus.",null,true,"His understanding and courage grew through the chapter."],
    [10,"John 10:11-18","shepherd","foundation","multiple-choice","How does the good shepherd differ from a hired hand?",["He owns more sheep","He lays down his life for the sheep","He never speaks","He avoids wolves by hiding"],1,"Jesus contrasts sacrificial care with self-protection."],
    [10,"John 10:27-29","shepherd","foundation","short-answer","Jesus said his sheep listen to his ___ and follow him. Fill in the word.",["voice"],null,"The sheep recognize the shepherd's voice."],
    [11,"John 11:17-27","resurrection","foundation","multiple-choice","Which sister confessed that Jesus is the Messiah, the Son of God, before Lazarus was raised?",["Mary","Martha","Salome","Joanna"],1,"Martha made this confession on the road."],
    [11,"John 11:35","love","foundation","true-false","John records that Jesus wept at Lazarus's tomb.",null,true,"Jesus shared the grief of those mourning."],
    [12,"John 12:1-8","worship","growing","multiple-choice","Who anointed Jesus' feet with expensive perfume at Bethany?",["Martha","Mary","Mary Magdalene at the tomb","The Samaritan woman"],1,"Mary of Bethany anointed his feet and wiped them with her hair."],
    [12,"John 12:24","discipleship","growing","short-answer","Jesus compared his coming death to a kernel of ___ falling into the ground. Fill in the word.",["wheat"],null,"A seed dies to produce many seeds."],
    [13,"John 13:1-17","service","foundation","multiple-choice","What servant task did Jesus perform for the disciples at the meal?",["Cooked the meal","Washed their feet","Carried their bags","Guarded the door"],1,"Jesus modeled humble service."],
    [13,"John 13:34-35","love","foundation","short-answer","Jesus gave a new command: love one ___ as he loved them. Fill in the word.",["another"],null,"Love marks Jesus' disciples."],
    [14,"John 14:6","identity","foundation","multiple-choice","Which three words did Jesus use to describe himself to Thomas?",["Way, truth, and life","Judge, king, and priest","Seed, vine, and branch","Light, door, and shepherd"],0,"Jesus said no one comes to the Father except through him."],
    [14,"John 14:16-27","holy-spirit","growing","true-false","Jesus promised another Advocate, the Holy Spirit, to be with his followers.",null,true,"The Spirit would teach and remind them."],
    [15,"John 15:1-8","discipleship","foundation","multiple-choice","In the vine teaching, who is the vine and who are the branches?",["Disciples are the vine; Jesus is a branch","Jesus is the vine; disciples are branches","Israel is the vine; Rome is a branch","The Father is a branch; disciples are roots"],1,"Remaining in Jesus leads to fruit."],
    [15,"John 15:13","love","foundation","short-answer","Greater love has no one than this: to lay down one's ___ for friends. Fill in the word.",["life"],null,"Jesus defines love by self-giving."],
    [16,"John 16:20-22","hope","growing","multiple-choice","What did Jesus promise would happen to the disciples' grief?",["It would be forgotten by force","It would turn to joy","It would prove weak faith","It would last forever"],1,"Like childbirth, sorrow gives way to joy."],
    [16,"John 16:33","hope","foundation","true-false","Jesus promised his followers would never face trouble in this world.",null,false,"He promised peace in him while trouble exists."],
    [17,"John 17:20-23","unity","growing","multiple-choice","For whom did Jesus pray beyond the disciples present with him?",["Only temple leaders","All who would believe through their message","Roman officials only","No one else"],1,"Jesus prayed for future believers' unity."],
    [17,"John 17:17","truth","growing","short-answer","Jesus asked the Father to sanctify his followers by the ___; God's word is truth. Fill in the word.",["truth"],null,"Sanctification is tied to God's true word."],
    [18,"John 18:15-27","discipleship","foundation","multiple-choice","How many times did Peter deny knowing Jesus that night?",["Once","Twice","Three times","Seven times"],2,"Peter denied Jesus three times before the rooster crowed."],
    [18,"John 18:33-38","truth","growing","short-answer","Which Roman governor asked Jesus, in paraphrase, 'What is truth?'",["Pilate","Pontius Pilate"],null,"Pilate questioned Jesus about kingship and truth."],
    [19,"John 19:28-30","cross","foundation","multiple-choice","What did Jesus say as he died, signaling completion?",["It is finished","I am thirsty only","Father, forgive them","Why have you forsaken me"],0,"John records the completion statement before Jesus bowed his head."],
    [19,"John 19:38-42","cross","growing","true-false","Joseph of Arimathea and Nicodemus helped bury Jesus.",null,true,"They placed him in a new garden tomb."],
    [20,"John 20:11-18","resurrection","foundation","multiple-choice","Who first saw the risen Jesus near the tomb and was sent to tell the disciples?",["Mary Magdalene","Martha","Salome","The Samaritan woman"],0,"Jesus called Mary by name."],
    [20,"John 20:24-29","faith","foundation","short-answer","Which disciple said he needed to see the nail marks before believing?",["Thomas"],null,"Jesus invited Thomas to believe."],
    [21,"John 21:1-14","resurrection","foundation","multiple-choice","What meal did the risen Jesus share with disciples by the lake?",["Bread and fish for breakfast","Passover lamb","Manna and quail","Wedding wine"],0,"Jesus cooked fish and bread on the shore."],
    [21,"John 21:15-19","restoration","growing","true-false","Jesus restored Peter by asking three times whether Peter loved him and commissioning him to feed his sheep.",null,true,"Peter was recommissioned to care for Jesus' people."]
  ];

  const QUESTIONS = RAW.map((row, index) => {
    const [chapter, reference, topic, difficulty, type, prompt, options, correct, explanation] = row;
    const base = {
      id: "john-" + String(chapter).padStart(2, "0") + "-" + (index % 2 + 1),
      season: "2026-27", book: "John", chapter, reference, topics: [topic],
      difficulty, type, prompt, explanation,
      editorialStatus: "church-created practice; awaiting second-reviewer and district confirmation",
      reviewer: "unassigned", contentRevision: "2026-12-19.1"
    };
    if (type === "multiple-choice") {
      base.choices = options.map((label, i) => ({ id: "c" + i, label }));
      base.correctChoiceId = "c" + correct;
      base.canonicalAnswer = options[correct];
      base.acceptedAnswers = [options[correct]];
    } else if (type === "true-false") {
      base.correctBoolean = correct;
      base.canonicalAnswer = correct ? "True" : "False";
      base.acceptedAnswers = [base.canonicalAnswer];
    } else {
      base.acceptedAnswers = options;
      base.canonicalAnswer = options[0];
    }
    return base;
  });

  const TOPICS = [...new Set(QUESTIONS.flatMap((q) => q.topics))].sort();
  return { CHAPTERS, QUESTIONS, TOPICS };
});
