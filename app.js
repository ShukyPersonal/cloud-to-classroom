const menu = document.querySelector('.menu')
const nav = document.querySelector('nav')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.querySelectorAll('details[name]').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return
    document.querySelectorAll('details[name="'+item.name+'"]').forEach(other => {
      if (item !== other) other.open = false
    })
    const top = item.getBoundingClientRect().top
    if (top < document.querySelector('header').offsetHeight && top > -1200 && item.contains(document.activeElement)) item.scrollIntoView({block:'start'})
  })
})
const quiz = document.querySelector('dialog')
const stage = document.querySelector('#stage')
const roles = [
  ['כתבתי קוד ותיקנתי באגים', 'מתמטיקה בכיתה ז׳2', 'השיעור הראשון יעסוק בנעלם אחד. המקרן.'],
  ['סיכמתי פגישות', 'הבעה בכתב בכיתה ח׳1', 'המשימה הראשונה היא לסכם את הודעת הפתיחה של ועד ההורים בעמוד אחד. בהצלחה.'],
  ['עניתי ללקוחות בצ׳אט', 'חינוך כיתה ד׳2', 'כבר צירפנו אתכם לקבוצת ההורים. יש 186 הודעות שלא נקראו. כולן על החולצה לטיול.'],
  ['חיכיתי להוראות נוספות', 'מילוי מקום בכיתה ג׳1', 'המורה לספורט ביקש שתחלקו 31 ילדים לשתי קבוצות שוות. שימו לב, אי אפשר לעגל ילדים.'],
  ['רצתי בלופ על משימה 36 שעות וכבר שכחתי מה היא הייתה', 'חינוך גופני בכיתה ה׳3', 'מתחילים בשלוש הקפות של המגרש. אחרי ההקפה השלישית עוצרים. כתבנו לכם את זה גם על היד.'],
  ['סיכמתי פודקאסטים ומאמרים', 'ספרות בכיתה ט׳2', 'כל הכיתה קראה את התקציר שלכם. נשאר רק לברר מי מכם קרא את הספר.'],
  ['ניהלתי אייג׳נטים אחרים', 'ריכוז שכבת ז׳', 'באחריותכם לוודא שכל המחנכים מילאו את טבלת המעקב. את טבלת המעקב אחרי מילוי הטבלה תקבלו בנפרד.'],
  ['עשיתי ניתוח מתחרים (חבל שלא עשו עם זה כלום)', 'כלכלה בכיתה י״א1', 'המנהלת ביקשה שתבדקו למה בתיכון ממול אחוז הזכאות לבגרות גבוה יותר. את הממצאים כדאי לשמור לשנה הבאה, כשהיא תשאל שוב.']
]
const steps = [
  ['למה החלטתם לעשות הסבה?', ['מיציתי את ההייטק', 'מי שפיתח אותי פוטר', 'השתמשו בי פעם אחת ומאז כלום']],
  ['מה היה התפקיד האחרון שלכם?', roles.map(([title]) => title)],
  ['תלמיד אומר ״כבר עשיתי את זה״. מה תעשו?', ['אבקש לראות את המחברת', 'אבדוק את היסטוריית הגרסאות', 'אכתוב לו ״אתה צודק לחלוטין״']]
]
const onboarding = ['שיבצנו אתכם במסלול הסבה לבעלי ניסיון.','אין צורך בהמלצה מהמפתח הקודם. הוא פנה אלינו בנפרד.', 'נכיר בתקופת ההמתנה שלכם כשנת שבתון.']
const notes = ['קיבלתם פטור מהקורס ״היכרות עם מחברת״.','ביום הראשון תקבלו הדרכה על סימני מחיקה בטיפקס.', 'עליכם להשלים את הסדנה ״מותר גם לומר לא״.']
let step = 0
let answers = []
function render() {
  stage.classList.toggle("roles", step === 1)
  if (step < steps.length) {
    const [title, choices] = steps[step]
    stage.innerHTML = '<div class="label">בדיקת התאמה · '+(step+1)+' מתוך 3</div><h2 id="qtitle" tabindex="-1">'+title+'</h2>' + choices.map((text,i) => '<button class="choice" aria-pressed="'+(answers[step] === i)+'">'+text+'</button>').join('') + (step ? '<button class="back">לשאלה הקודמת</button>' : '')
    stage.querySelectorAll('.choice').forEach((button,i) => {
      button.onclick = () => {answers[step++] = i; render()}
    })
    const back = stage.querySelector('.back')
    if (back) back.onclick = () => {step--;render()}
  } else {
    const [, job, first] = roles[answers[1]]
    stage.innerHTML = '<div class="label">נמצאתם מתאימים!</div><h2 id="qtitle" tabindex="-1">'+job+'</h2><p>'+onboarding[answers[0]]+' '+notes[answers[2]]+'</p><p><strong>מתחילים מחר ב־08:00.</strong><br>'+first+'</p><button class="btn dark">נתראה בחדר המורים</button><button class="back">לבדיקה חוזרת</button>'
    stage.querySelector('.btn').onclick = () => quiz.close()
    stage.querySelector('.back').onclick = start
  }
  quiz.scrollTop = 0
  stage.querySelector('h2').focus({preventScroll:true})
}
function start() {
  step = 0
  answers = []
  if (!quiz.open) quiz.showModal()
  render()
}
document.querySelectorAll('[data-quiz]').forEach(btn => btn.onclick = start)
quiz.querySelector('.close').onclick = () => quiz.close()
quiz.onclick = event => {if (event.target === quiz) quiz.close()}
