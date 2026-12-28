
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm';
const URL='https://blxypnbtdkcopowxoizo.supabase.co';
const KEY='sb_publishable_Q7IZuHAHgUbcPteby36MKA_CNC3_DLM';
const db=createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const app=document.getElementById('app');
const state={user:null,teacher:false,tab:'overview',data:{},token:null,assignment:null,qs:[],drafts:[],mode:'auditory',answers:{},lastResult:null,reportFilter:{course:'',semester:'',period:'',classId:''},busy:false};
const fmt=n=>Number.isFinite(Number(n))?new Intl.NumberFormat('ar-SA',{maximumFractionDigits:1}).format(Number(n)):'—';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=x=>document.getElementById(x);
const val=x=>id(x)?.value||'';
const join=a=>(a||[]).join('');
const option=(value,label,selected)=>'<option value="'+e(value)+'"'+(selected?' selected':'')+'>'+e(label)+'</option>';
const label=(x)=>'<label>'+e(x)+'</label>';
const field=(name,x,type='text',value='',required=true)=>'<label for="'+e(name)+'">'+e(x)+'</label><input id="'+e(name)+'" name="'+e(name)+'" type="'+type+'" value="'+e(value)+'" '+(required?'required':'')+'>';
const btn=(action,text,cls='ghost',data='')=>'<button type="button" class="'+cls+'" data-action="'+e(action)+'" '+data+'>'+text+'</button>';
const card=(title,body,extra='')=>'<section class="card '+extra+'"><h2>'+title+'</h2>'+body+'</section>';
const notice=(msg,err=false)=>{let n=id('notice');if(!n){n=document.createElement('div');n.id='notice';document.body.append(n)}n.textContent=msg;n.style.background=err?'#a32255':'#39234F';n.classList.remove('hidden');clearTimeout(notice.timer);notice.timer=setTimeout(()=>n.classList.add('hidden'),4700)};
const header=()=>'<header class="hero"><div class="eyebrow">المملكة العربية السعودية · وزارة التعليم</div><h1>✦ تمكّن</h1><p>منصة الدعم التعليمي وقياس الأثر</p><p>الثانوية الثالثة بمحافظة جدة · ١٤٤٨هـ</p></header>';
const footer=()=>'<div class="footer">معلمة المادة: منى سعد الثقفي &nbsp; | &nbsp; مديرة المدرسة: أمل سعيد الزهراني</div>';
const view=body=>{app.innerHTML='<main>'+header()+body+footer()+'</main>'};
const handleErr=ex=>{console.error(ex);notice(ex?.message||'حدث خطأ، أعيدي المحاولة',true)};
const enc=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
const link=t=>location.origin+location.pathname+'#s='+t;
const query=async(table,columns='*')=>{const {data,error}=await db.from(table).select(columns).limit(3000);if(error)throw error;return data||[]};
const sortAR=(a,b)=>String(a.full_name||'').localeCompare(String(b.full_name||''),'ar');
const check=async()=>{const {data:{session}}=await db.auth.getSession();state.user=session?.user||null;if(state.user){const {data,error}=await db.from('teacher_roles').select('user_id').eq('user_id',state.user.id).maybeSingle();state.teacher=!error&&!!data}else state.teacher=false};
async function refresh(){const tables=['courses','classes','students','enrollments','questions','assignments','assignment_questions','attempts','grade_records','certificates'];const all=await Promise.all(tables.map(t=>query(t)));state.data=Object.fromEntries(tables.map((t,i)=>[t,all[i]]));state.data.students.sort(sortAR);renderAdmin()}
const names=()=>state.data.students||[];
const courses=()=>state.data.courses||[];
const classes=()=>state.data.classes||[];
const courseLabel=x=>courses().find(c=>c.id===x)?.title||'غير محدد';
const classLabel=c=>c?c.grade+' '+c.section+' · الفصل '+c.semester:'غير محدد';
const getClass=s=>{const enr=(state.data.enrollments||[]).filter(x=>x.student_id===s.id&&!x.end_at).sort((a,b)=>String(b.start_at).localeCompare(String(a.start_at)))[0];return classes().find(c=>c.id===enr?.class_id)};
const classOptions=(first='اختاري الشعبة')=>option('',first)+join(classes().map(c=>option(c.id,classLabel(c))));
const courseOptions=()=>option('','اختاري المقرر')+join(courses().map(c=>option(c.id,c.title+' · الفصل '+c.semester)));
const studentOptions=()=>option('','اختاري الطالبة')+join(names().map(s=>option(s.id,s.full_name+' · '+classLabel(getClass(s)))));
const modeNames={auditory:'سمعي',visual:'بصري',written:'كتابي',kinesthetic:'حركي'};
const modeSymbols={auditory:'🎧',visual:'👁️',written:'✏️',kinesthetic:'🧩'};
const percent=(v,max)=>v==null||!max?null:Math.round(Number(v)/Number(max)*1000)/10;
function renderHome(){view('<div class="panels">'+card('🌸 مرحبًا بكِ','<p>تعلّمي بالطريقة التي تناسبكِ، وأعيدي المحاولة حتى تحققي الإتقان.</p><div class="grid2">'+join(Object.keys(modeNames).map(k=>'<div class="stat" style="text-align:center"><div style="font-size:38px">'+modeSymbols[k]+'</div><b>'+modeNames[k]+'</b></div>'))+'</div><p class="alert">دخول الطالبة يكون من خلال رابطها الشخصي الذي ترسله المعلمة، ولا تُعرض أسماء الطالبات للعامة.</p>','pink')+card('🔐 بوابة المعلمة','<p>دخول محمي لإدارة الطالبات والأسئلة والإسنادات والتقارير.</p>'+btn('login','دخول المعلمة','')+'<p class="mini">يجب اعتماد صلاحية المعلمة قبل استخدام لوحة الإدارة.</p>')+'</div>')}
function renderLogin(){view(card('🔐 دخول المعلمة','<form id="login-form">'+field('email','البريد الإلكتروني','email')+field('password','كلمة المرور','password')+'<div class="toolbar"><button type="submit">دخول</button>'+btn('register','إنشاء حساب معلمة','ghost')+btn('home','الرئيسية','ghost')+'</div></form><p class="alert">إنشاء الحساب لا يمنح صلاحية الإدارة تلقائيًا. تُعتمد الصلاحية بصورة منفصلة لحماية بيانات الطالبات.</p>'))}
function renderRegister(){view(card('إنشاء حساب المعلمة','<form id="register-form">'+field('email','البريد الإلكتروني','email')+field('password','كلمة مرور قوية','password')+'<button type="submit">إنشاء الحساب</button></form><p class="alert">بعد تأكيد بريدك الإلكتروني، يجب تفعيل دور المعلمة في Supabase إداريًا. لا تُفعّل الصلاحيات تلقائيًا لأول زائر.</p>'+btn('login','العودة لتسجيل الدخول')))}
function renderUnauthorized(){view(card('الحساب يحتاج اعتمادًا','<p>تم التعرف على الحساب، لكن ليس لديه بعد صلاحية إدارة المنصة. ينبغي اعتماد هذا الحساب من قاعدة البيانات بواسطة مالكة المشروع.</p><p class="mini">معرّف الحساب لا يُستخدم ككلمة مرور أو مفتاح سري.</p><code style="overflow-wrap:anywhere">'+e(state.user?.id)+'</code><div class="toolbar">'+btn('retry-role','إعادة التحقق','')+btn('logout','تسجيل الخروج')+'</div>','gold'))}
function renderAdmin(){
 const d=state.data, tabs=[['overview','الرئيسية'],['students','الطالبات'],['structure','الشعب والمقررات'],['questions','بنك الأسئلة'],['assignments','الإسنادات'],['grades','الدرجات'],['reports','التقارير']];
 let body='<div class="split toolbar"><span class="pill">لوحة المعلمة</span><div class="btnrow">'+btn('refresh','تحديث')+btn('logout','خروج','danger')+'</div></div><nav class="tabs">'+join(tabs.map(([k,t])=>'<button type="button" class="'+(state.tab===k?'active':'')+'" data-action="tab" data-tab="'+k+'">'+t+'</button>'))+'</nav>';
 try{body+=({'overview':overview,'students':studentsView,'structure':structureView,'questions':questionsView,'assignments':assignmentsView,'grades':gradesView,'reports':reportsView}[state.tab]||overview)()}catch(ex){console.error(ex);body+=card('تعذر عرض الصفحة',e(ex.message))}
 view(body);
}
function overview(){
 const d=state.data;const done=(d.attempts||[]).filter(a=>Number(a.score)>=90).length;
 return '<div class="grid3">'+join([['الطالبات',d.students.length],['الشعب',d.classes.length],['الأسئلة',d.questions.length],['الإسنادات',d.assignments.length],['المحاولات',d.attempts.length],['محاولات الإتقان',done]].map(x=>'<div class="stat"><small>'+x[0]+'</small><strong>'+fmt(x[1])+'</strong></div>'))+'</div>'+card('إنجازات قياس الأثر','<p>تُعرض نتائج الاختبارات القبلية والبعدية منفصلة عن نسبة إتمام النشاط. حد الإتقان: ٩٠٪، والغياب غير محسوب صفرًا.</p><div class="toolbar">'+btn('tab','الطالبات','', 'data-tab="students"')+btn('tab','بنك الأسئلة','ghost','data-tab="questions"')+btn('tab','التقارير','ghost','data-tab="reports"')+'</div>','pink');
}
function studentsView(){
 const options=classOptions();
 const rows=join(names().map(s=>'<tr><td>'+e(s.full_name)+'</td><td>'+e(classLabel(getClass(s)))+'</td><td><span class="pill '+(s.active?'good':'')+'">'+(s.active?'نشطة':'موقوفة')+'</span></td><td><div class="actions">'+btn('make-link','توليد رابط','ghost','data-id="'+s.id+'"')+btn('transfer','نقل','ghost','data-id="'+s.id+'"')+btn('toggle-student',s.active?'تعطيل':'تفعيل','ghost','data-id="'+s.id+'"')+'</div></td></tr>'));
 return card('إضافة طالبة','<form id="student-form" class="grid2"><div>'+field('student-name','اسم الطالبة')+'</div><div>'+label('الشعبة')+'<select id="student-class" required>'+options+'</select></div><div><button type="submit">إضافة الطالبة وإنشاء رابط آمن</button></div></form>')+
 card('استيراد الطالبات من Excel أو CSV','<p class="mini">لا تُستورد أي طالبة دون مراجعة أسماء الأوراق وربطها بالشعب. اكتبي أسماء الشعب في أسماء أوراق Excel، أو حددي شعبة للاستيراد من CSV.</p><div class="grid2"><div>'+label('الشعبة الافتراضية عند عدم مطابقة اسم الورقة')+'<select id="import-class">'+options+'</select></div><div>'+label('ملف الطالبات')+'<input type="file" id="roster" accept=".csv,.xlsx,.xls"></div></div>'+btn('import-roster','معاينة واستيراد','')+'<div id="import-status" class="mini"></div>')+
 card('سجل الطالبات · '+fmt(names().length),'<div class="tablewrap"><table><thead><tr><th>الطالبة</th><th>الشعبة الحالية</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>'+rows+'</tbody></table></div>');
}
function structureView(){
 return '<div class="grid2">'+card('إضافة مقرر','<form id="course-form">'+field('course-name','اسم المقرر')+label('الفصل')+'<select id="course-term">'+option(1,'الأول')+option(2,'الثاني')+'</select><button type="submit">إضافة مقرر</button></form><div class="tablewrap"><table>'+join(courses().map(c=>'<tr><td>'+e(c.title)+'</td><td>الفصل '+c.semester+'</td><td>'+btn('rename-course','تعديل','ghost','data-id="'+c.id+'"')+'</td></tr>'))+'</table></div>')+card('إضافة شعبة','<form id="class-form">'+field('class-grade','الصف (أولى، ثاني، ثالث)')+field('class-section','رقم الشعبة')+label('الفصل الدراسي')+'<select id="class-term">'+option(1,'الأول')+option(2,'الثاني')+'</select>'+label('المقرر')+'<select id="class-course">'+courseOptions()+'</select><button>إضافة الشعبة</button></form><div class="tablewrap"><table>'+join(classes().map(c=>'<tr><td>'+e(classLabel(c))+'</td><td>'+e(courseLabel(c.course_id))+'</td></tr>'))+'</table></div>')+'</div>';
}
function questionsView(){
 const rows=join((state.data.questions||[]).map(q=>'<tr><td>'+e(courseLabel(q.course_id))+'</td><td>'+e(q.unit)+'</td><td>'+e(q.skill)+'</td><td>'+e(modeNames[q.learning_mode])+'</td><td>'+e(q.question).slice(0,95)+'</td><td>'+btn('edit-question','تعديل','ghost','data-id="'+q.id+'"')+' '+btn('delete-question','حذف','danger','data-id="'+q.id+'"')+'</td></tr>'));
 return card('إضافة سؤال','<form id="question-form" class="grid2"><input id="q-id" type="hidden"><div>'+label('المقرر')+'<select id="q-course" required>'+courseOptions()+'</select></div><div>'+label('الفترة')+'<select id="q-period">'+option(1,'الأولى')+option(2,'الثانية')+'</select></div><div>'+field('q-unit','الوحدة')+'</div><div>'+field('q-skill','المهارة')+'</div><div>'+label('نمط التعلم')+'<select id="q-mode">'+join(Object.entries(modeNames).map(([k,v])=>option(k,v)))+'</select></div><div>'+label('نوع السؤال')+'<select id="q-type">'+join([['choice','اختيار من متعدد'],['text','إجابة قصيرة'],['order','ترتيب'],['match','مطابقة']].map(([k,v])=>option(k,v)))+'</select></div><div style="grid-column:1/-1">'+label('نص السؤال')+'<textarea id="q-text" required></textarea></div><div>'+label('الخيارات (سطر لكل خيار، وللمطابقة: اليسار|اليمين)')+'<textarea id="q-options" placeholder="الخيار الأول&#10;الخيار الثاني"></textarea></div><div>'+label('الإجابة (نص الخيار الصحيح أو الإجابة القصيرة، والترتيب حسب ترتيب الأسطر)')+'<textarea id="q-answer"></textarea></div><div>'+field('q-media','رابط صورة أو وسائط اختياري','url','',false)+'</div><div><button type="submit">حفظ السؤال</button></div></form>')+card('بنك الأسئلة · '+fmt(state.data.questions.length),'<div class="tablewrap"><table><thead><tr><th>المقرر</th><th>الوحدة</th><th>المهارة</th><th>النمط</th><th>السؤال</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>');
}
function assignmentsView(){
 const opts=join(state.data.questions.map(q=>option(q.id,(q.skill||'مهارة')+' · '+modeNames[q.learning_mode]+' · '+q.question.slice(0,65))));
 const rows=join(state.data.assignments.map(a=>'<tr><td>'+e(names().find(s=>s.id===a.student_id)?.full_name)+'</td><td>'+e(a.title)+'</td><td>'+e(courseLabel(a.course_id))+'</td><td>ف'+a.semester+' / فترة '+(a.period||1)+'</td><td>'+btn('toggle-assignment',a.active?'إلغاء':'إعادة تفعيل','ghost','data-id="'+a.id+'"')+'</td></tr>'));
 return card('إسناد نشاط علاجي','<form id="assignment-form"><div class="grid2"><div>'+field('a-title','عنوان النشاط')+'</div><div>'+label('المقرر')+'<select id="a-course" required>'+courseOptions()+'</select></div><div>'+label('الشعبة (لإسناد جماعي)')+'<select id="a-class">'+classOptions('إسناد فردي')+'</select></div><div>'+label('الطالبة (للإسناد الفردي)')+'<select id="a-student">'+studentOptions()+'</select></div><div>'+label('الفصل الدراسي')+'<select id="a-semester">'+option(1,'الأول')+option(2,'الثاني')+'</select></div><div>'+label('الفترة')+'<select id="a-period">'+option(1,'الأولى')+option(2,'الثانية')+'</select></div></div>'+label('اختاري الأسئلة (Ctrl لتحديد أكثر من سؤال)')+'<select multiple required id="a-questions" style="min-height:180px">'+opts+'</select><p class="mini">يجب أن تنتمي الأسئلة للمقرر والفترة المختارين، وأن يغطي المحتوى أنماط التعلم المتاحة.</p><button>إنشاء الإسناد</button></form>')+card('الإسنادات الحالية','<div class="tablewrap"><table><thead><tr><th>الطالبة</th><th>النشاط</th><th>المقرر</th><th>الوقت</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>');
}
function gradesView(){
 const rows=join(state.data.grade_records.map(g=>'<tr><td>'+e(names().find(s=>s.id===g.student_id)?.full_name)+'</td><td>'+e(courseLabel(g.course_id))+'</td><td>'+e(({pre:'قبلي',post:'بعدي',total:'كلي'})[g.kind])+'</td><td>'+(g.absent?'غياب':fmt(g.score)+' / '+fmt(g.max_score))+'</td></tr>'));
 return card('رصد درجات القياس','<form id="grade-form" class="grid2"><div>'+label('الطالبة')+'<select id="g-student" required>'+studentOptions()+'</select></div><div>'+label('المقرر')+'<select id="g-course" required>'+courseOptions()+'</select></div><div>'+label('الفصل')+'<select id="g-semester">'+option(1,'الأول')+option(2,'الثاني')+'</select></div><div>'+label('الفترة')+'<select id="g-period">'+option(1,'الأولى')+option(2,'الثانية')+'</select></div><div>'+label('نوع الدرجة')+'<select id="g-kind">'+option('pre','قبلي')+option('post','بعدي')+option('total','كلي')+'</select></div><div>'+field('g-score','الدرجة','number','',false)+'</div><div>'+field('g-max','الدرجة الكلية','number','20',false)+'</div><div><label><input id="g-absent" type="checkbox"> غائبة (لا تُحسب صفرًا)</label></div><div><button>حفظ الدرجة</button></div></form>')+card('استيراد درجات من Excel أو CSV','<p class="mini">اختاري المقرر والفصل والفترة ونوع التقييم، ثم ملفًا يحتوي أعمدة: الاسم، الدرجة، الدرجة الكلية، الحالة. لا تُحتسب الغائبة صفرًا.</p><div class="grid2"><div>'+label('المقرر')+'<select id="gi-course">'+courseOptions()+'</select></div><div>'+label('الفصل')+'<select id="gi-semester">'+option(1,'الأول')+option(2,'الثاني')+'</select></div><div>'+label('الفترة')+'<select id="gi-period">'+option(1,'الأولى')+option(2,'الثانية')+'</select></div><div>'+label('نوع التقييم')+'<select id="gi-kind">'+option('pre','قبلي')+option('post','بعدي')+option('total','كلي')+'</select></div><div>'+label('الملف')+'<input id="grade-file" type="file" accept=".csv,.xlsx,.xls"></div></div>'+btn('import-grades','معاينة واستيراد','')+'<p id="grade-status" class="mini"></p>')+card('الدرجات المسجلة','<div class="tablewrap"><table><thead><tr><th>الطالبة</th><th>المقرر</th><th>نوع</th><th>الدرجة</th></tr></thead><tbody>'+rows+'</tbody></table></div>');
}
function reportData(){
 const filter=state.reportFilter;
 const students=names().filter(s=>!filter.classId||getClass(s)?.id===filter.classId).map(s=>{
  const records=state.data.grade_records.filter(g=>g.student_id===s.id&&(!filter.course||g.course_id===filter.course)&&(!filter.semester||String(g.semester)===filter.semester)&&(!filter.period||String(g.period)===filter.period));
  const pre=records.filter(g=>g.kind==='pre'&&!g.absent&&g.max_score).map(g=>percent(g.score,g.max_score));
  const post=records.filter(g=>g.kind==='post'&&!g.absent&&g.max_score).map(g=>percent(g.score,g.max_score));
  const avg=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10:null;
  const ass=state.data.assignments.filter(a=>a.student_id===s.id&&(!filter.course||a.course_id===filter.course)&&(!filter.semester||String(a.semester)===filter.semester)&&(!filter.period||String(a.period)===filter.period));
  const attempts=state.data.attempts.filter(a=>ass.some(x=>x.id===a.assignment_id));
  return {name:s.full_name,cl:classLabel(getClass(s)),pre:avg(pre),post:avg(post),improvement:pre.length&&post.length?Math.round((avg(post)-avg(pre))*10)/10:null,tries:attempts.length,best:attempts.length?Math.max(...attempts.map(a=>Number(a.score)||0)):null,absence:records.filter(g=>g.absent).length};
 });
 return students;
}
function reportsView(){
 const rows=reportData();
 const tr=join(rows.map(r=>'<tr><td>'+e(r.name)+'</td><td>'+e(r.cl)+'</td><td>'+fmt(r.pre)+'</td><td>'+fmt(r.post)+'</td><td>'+fmt(r.improvement)+'</td><td>'+r.tries+'</td><td>'+fmt(r.best)+'</td><td>'+r.absence+'</td></tr>'));
 const bar=join(rows.filter(r=>r.pre!==null||r.post!==null).slice(0,25).map(r=>'<div style="margin:15px 0"><b>'+e(r.name)+'</b><small> · قبلي '+fmt(r.pre)+'٪ / بعدي '+fmt(r.post)+'٪</small><div class="bar"><span style="width:'+Math.max(0,Math.min(100,r.post||0))+'%"></span></div></div>'));
 return card('التقارير وقياس الأثر','<div class="grid2 no-print"><div>'+label('تصفية حسب المقرر')+'<select data-filter="course">'+option('','كل المقررات',!state.reportFilter.course)+join(courses().map(c=>option(c.id,c.title+' · ف'+c.semester,state.reportFilter.course===c.id)))+'</select></div><div>'+label('تصفية حسب الشعبة')+'<select data-filter="classId">'+option('','كل الشعب',!state.reportFilter.classId)+join(classes().map(c=>option(c.id,classLabel(c),state.reportFilter.classId===c.id)))+'</select></div><div>'+label('الفصل')+'<select data-filter="semester">'+option('','الكل',!state.reportFilter.semester)+option('1','الأول',state.reportFilter.semester==='1')+option('2','الثاني',state.reportFilter.semester==='2')+'</select></div><div>'+label('الفترة')+'<select data-filter="period">'+option('','الكل',!state.reportFilter.period)+option('1','الأولى',state.reportFilter.period==='1')+option('2','الثانية',state.reportFilter.period==='2')+'</select></div></div><div class="toolbar no-print">'+btn('export-csv','تنزيل CSV','')+btn('export-excel','تنزيل Excel','ghost')+btn('print','حفظ PDF / طباعة','ghost')+'</div><p class="mini">يُستبعد الغياب من متوسطات التحسن، وتبقى الدرجة الفعلية للمحاولة منفصلة عن إتمام النشاط.</p><div class="tablewrap"><table><thead><tr><th>الطالبة</th><th>الشعبة</th><th>قبلي %</th><th>بعدي %</th><th>التغير</th><th>المحاولات</th><th>أفضل أداء %</th><th>الغياب</th></tr></thead><tbody>'+tr+'</tbody></table></div>')+card('مؤشر الأداء البعدي',bar||'<p>لا توجد بيانات قياس بعدي بعد.</p>');
}
async function addStudent(name,classid){
 const raw=token(),hash=await enc(raw);
 const {data:s,error}=await db.from('students').insert({full_name:name,token_hash:hash}).select('id').single();if(error)throw error;
 const {error:er}=await db.from('enrollments').insert({student_id:s.id,class_id:classid});if(er)throw er;
 return raw;
}
function showLink(raw){const url=link(raw);view(card('رابط الطالبة الشخصي','<p>هذا الرابط يظهر مرة واحدة، انسخيه واحفظيه بصورة آمنة. لا تنشريه في مجموعة عامة.</p><div class="alert">'+e(url)+'</div>'+btn('copy-url','نسخ الرابط','', 'data-url="'+e(url)+'"')+' '+btn('back-admin','العودة إلى اللوحة')+'<p class="mini">عند إنشاء رابط جديد للطالبة يتوقف الرابط القديم مباشرة.</p>','gold'))}
async function api(action,data={}){
 const res=await fetch(URL+'/functions/v1/student-activities',{method:'POST',headers:{'content-type':'application/json','apikey':KEY},body:JSON.stringify({action,token:state.token,...data}),cache:'no-store'});
 const out=await res.json();if(!res.ok)throw Error(out.error||'تعذر الوصول إلى النشاط');return out;
}
function renderStudentPortal(data){
 state.assignment=null;const rows=(data.assignments||[]).map(a=>'<div class="card" style="margin:12px 0"><div class="split"><div><h3>'+e(a.title)+'</h3><span class="pill">الفصل '+a.semester+' · الفترة '+(a.period||1)+'</span><p class="mini">'+e(a.courses?.title||'')+'</p><p>أفضل درجة: '+fmt(a.best)+'٪ · عدد المحاولات: '+fmt(a.attempts)+'</p></div>'+btn('open-assignment','ابدئي النشاط','', 'data-id="'+a.id+'"')+'</div></div>').join('');
 view('<div class="toolbar">'+btn('student-back','الرئيسية','ghost')+'</div>'+card('أهلًا '+e(data.student),'اختاري النشاط المسند إليكِ. يمكنك تجربة نمط تعلم آخر وإعادة المحاولة للوصول إلى الإتقان.')+(rows||card('لا توجد إسنادات','لا يوجد نشاط مسند إلى رابطكِ حاليًا.')));
}
async function studentPortal(){const d=await api('portal');renderStudentPortal(d)}
function renderPlayer(){
 const a=state.assignment;if(!a)return;
 const modes=[...new Set(state.qs.map(q=>q.learning_mode))];
 const top='<div class="toolbar">'+btn('portal','العودة إلى الإسنادات','ghost')+'</div>'+card('🌸 '+e(a.title),'<p>اختاري أسلوب تعلم يناسبكِ. لا تفقدين إجاباتك عند الانتقال بين الأنماط.</p><div class="grid2">'+join(modes.map(m=>'<button type="button" class="mode '+(state.mode===m?'active':'')+'" data-action="mode" data-mode="'+m+'"><span class="symbol">'+modeSymbols[m]+'</span><span>'+modeNames[m]+'</span></button>'))+'</div>');
 const group=state.qs.filter(q=>q.learning_mode===state.mode);
 const body=join(group.map((q,i)=>{
  const ans=state.answers[q.id];
  let f='';
  if(q.media_url&&/^https:\/\//.test(q.media_url)){f+='<p><a target="_blank" rel="noopener noreferrer" href="'+e(q.media_url)+'">فتح الوسائط المرفقة</a></p>';if(/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(q.media_url))f+='<img class="media" alt="وسائط السؤال" loading="lazy" src="'+e(q.media_url)+'">';}
  if(q.question_type==='text')f+='<input data-answer="'+q.id+'" value="'+e(ans||'')+'" placeholder="اكتبي إجابتك هنا">';
  else if(q.question_type==='choice'){const opts=Array.isArray(q.options)?q.options:[];f+=join(opts.map((o,j)=>'<label class="choice"><input type="radio" name="answer-'+q.id+'" data-answer="'+q.id+'" value="'+e(o)+'" '+(ans===o?'checked':'')+'>'+e(o)+'</label>'))}
  else if(q.question_type==='order'){const order=Array.isArray(ans)?ans:Array.isArray(q.options)?q.options:[];f+='<ul class="order-list">'+join(order.map((x,j)=>'<li draggable="true" data-question="'+q.id+'" data-i="'+j+'"><span>⋮⋮ '+e(x)+'</span><span>'+btn('up','↑','ghost','data-id="'+q.id+'" data-i="'+j+'"')+' '+btn('down','↓','ghost','data-id="'+q.id+'" data-i="'+j+'"')+'</span></li>'))+'</ul>'}
  else if(q.question_type==='match'){const opts=q.options&&typeof q.options==='object'?q.options:{};const keys=Array.isArray(opts.left)?opts.left:[],pool=Array.isArray(opts.right)?opts.right:[];f+=join(keys.map(k=>'<div>'+label(k)+'<select data-match="'+q.id+'" data-left="'+e(k)+'">'+option('','اختاري المطابقة')+join(pool.map(v=>option(v,v,ans?.[k]===v)))+'</select></div>'))}
  return '<div class="question"><b>السؤال '+(i+1)+': '+e(q.question)+'</b> '+(state.mode==='auditory'?btn('speak','🔊 استمعي','ghost','data-text="'+e(q.question)+'"'):'')+f+'</div>';
 }));
 view(top+card(modeSymbols[state.mode]+' التعلم '+modeNames[state.mode],body+'<div class="toolbar">'+btn('save-answers','حفظ الإجابات','ghost')+btn('submit-attempt','تصحيح المحاولة','')+'</div>'));
}
function renderResult(r){
 const celebration=r.mastered?'<div class="star">✦ ⭐ ✨ ⭐ ✦</div><h2>أحسنتِ! حققتِ الإتقان</h2>':'<h2>محاولة جيدة، واصلي التعلم</h2>';
 state.lastResult=r;
 view('<div class="toolbar">'+btn('portal','العودة إلى الإسنادات','ghost')+'</div><section class="certificate">'+celebration+'<p>'+e(r.student)+' · '+e(r.title)+'</p><h1>'+fmt(r.score)+'٪</h1><p>درجتكِ الفعلية: '+fmt(r.correct)+' من '+fmt(r.total)+' إجابات صحيحة</p><p><span class="pill '+(r.mastered?'good':'gold')+'">'+(r.mastered?'إتمام النشاط ١٠٠٪':'الهدف ٩٠٪ للإتقان')+'</span></p><div class="signatures"><div>معلمة المادة<br><b>منى سعد الثقفي</b></div><div>مديرة المدرسة<br><b>أمل سعيد الزهراني</b></div></div></section><div class="toolbar no-print">'+btn('retry','إعادة المحاولة','')+(r.mastered?btn('print','طباعة الشهادة / PDF','ghost'):'')+'</div>');
}
async function loadAssignment(assignmentId){
 const data=await api('load',{assignment_id:assignmentId});
 state.assignment=data.assignment;state.qs=data.questions;state.drafts=data.drafts;
 state.mode=data.questions[0]?.learning_mode||'auditory';
 state.answers={...(data.drafts.find(x=>x.learning_mode===state.mode)?.answers||{})};renderPlayer();
}
function download(filename,content,type='text/csv;charset=utf-8'){const b=new Blob(['\uFEFF',content],{type});const url=URLCreate(b);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>window.URL.revokeObjectURL(url),3000)}
function URLCreate(blob){return window.URL.createObjectURL(blob)}
function toCSV(rows){return rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')}
function clean(v){return String(v||'').trim().replace(/\s+/g,' ')}
async function importRoster(){
 const file=id('roster')?.files?.[0],cl=val('import-class');if(!file)throw Error('اختاري ملفًا أولًا');
 let sheets=[];
 if(/\.csv$/i.test(file.name)){
  const txt=await file.text(),lines=txt.replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);
  const parsed=lines.map(l=>l.split(/[,;\t]/).map(clean));sheets=[{name:'CSV',rows:parsed}];
 }else{
  const XLSX=await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');
  const workbook=XLSX.read(await file.arrayBuffer(),{type:'array'});
  sheets=workbook.SheetNames.map(name=>({name,rows:XLSX.utils.sheet_to_json(workbook.Sheets[name],{header:1,defval:''})}));
 }
 const preview=sheets.map(sh=>{
  const target=classes().find(c=>clean(sh.name).includes(c.grade)&&new RegExp('(^|\\D)'+c.section+'(\\D|$)').test(sh.name))||classes().find(c=>c.id===cl);
  let rows=sh.rows||[];const first=rows[0]?.map(v=>clean(v))||[];
  const idx=Math.max(0,first.findIndex(v=>/اسم|الطالبة|name/i.test(v)));
  if(first.some(x=>/اسم|الطالبة|name/i.test(x)))rows=rows.slice(1);
  const names=rows.map(r=>clean(r[idx])).filter(n=>n.length>2&&!/^\d+$/.test(n));
  return {sheet:sh.name,target,names};
 });
 const summary=preview.map(x=>x.sheet+' ← '+(x.target?classLabel(x.target):'دون شعبة')+' ('+x.names.length+' طالبة)').join('\n');
 if(preview.some(x=>!x.target))throw Error('راجعي ربط أوراق Excel بالشعب، واختاري الشعبة الافتراضية: '+summary);
 if(!confirm('معاينة الاستيراد:\n'+summary+'\nهل تعتمدي إضافة الطالبات؟'))return;
 let added=0;
 for(const sh of preview)for(const name of sh.names){
  const existing=names().find(s=>clean(s.full_name)===name&&getClass(s)?.id===sh.target.id);
  if(existing)continue;
  await addStudent(name,sh.target.id);added++;
 }
 notice('تمت إضافة '+added+' طالبة. لم تُعرض الروابط الجديدة للاستيراد؛ استخدمي زر توليد رابط لكل طالبة.');
 await refresh();
}

async function importGrades(){
 const file=id('grade-file')?.files?.[0],course=val('gi-course'),sem=Number(val('gi-semester')),period=Number(val('gi-period')),kind=val('gi-kind');
 if(!file||!course)throw Error('اختاري المقرر والملف');
 let sheets=[];
 if(/\.csv$/i.test(file.name)){const rows=(await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean).map(l=>l.split(/[,;\t]/).map(clean));sheets=[{name:'CSV',rows}]}
 else{const XLSX=await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});sheets=wb.SheetNames.map(name=>({name,rows:XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:''})}))}
 const pending=[],errors=[];
 for(const sh of sheets){
  const rows=sh.rows||[];if(!rows.length)continue;
  const top=rows[0].map(v=>clean(v));
  const idx=pat=>top.findIndex(v=>pat.test(v));
  const named=top.some(v=>/اسم|الطالبة|name/i.test(v));
  const ni=named?idx(/اسم|الطالبة|name/i):0,si=named?idx(/الدرجة|score/i):1,mi=named?idx(/الكلية|النهاية|max/i):2,ai=named?idx(/الحالة|غياب|status/i):-1;
  if(ni<0||si<0){errors.push(sh.name+': أعمدة الاسم والدرجة غير واضحة');continue}
  const sheetClass=classes().find(c=>clean(sh.name).includes(c.grade)&&new RegExp('(^|\\D)'+c.section+'(\\D|$)').test(sh.name));
  for(const row of rows.slice(named?1:0)){
   const name=clean(row[ni]);if(!name||name.length<3)continue;
   const matches=names().filter(s=>clean(s.full_name)===name&&(!sheetClass||getClass(s)?.id===sheetClass.id));
   if(matches.length!==1){errors.push(name+': '+(matches.length?'اسم مكرر':'غير موجود'));continue}
   const absent=/غائبة|غائب|absent|^غ$/i.test(clean(ai>=0?row[ai]:row[si]));
   const raw=clean(row[si]),maxRaw=mi>=0?clean(row[mi]):'20';
   const score=Number(raw),max=Number(maxRaw);
   if(!absent&&(!raw||!maxRaw||!Number.isFinite(score)||!Number.isFinite(max)||score<0||max<=0||score>max)){errors.push(name+': درجة غير صحيحة');continue}
   pending.push({student_id:matches[0].id,course_id:course,semester:sem,period,kind,score:absent?null:score,max_score:absent?null:max,absent});
  }
 }
 if(errors.length){id('grade-status').textContent='يلزم تصحيح الملف أولًا:\n'+errors.slice(0,25).join('\n');throw Error('بعض السجلات غير صالحة أو غير متطابقة')}
 if(!pending.length)throw Error('لم أجد درجات صالحة في الملف');
 if(!confirm('تمت مطابقة '+pending.length+' سجلًا. تأكدي من نوع التقييم والفترة قبل الاستيراد. هل تعتمدين العملية؟'))return;
 for(let i=0;i<pending.length;i+=250){const {error}=await db.from('grade_records').insert(pending.slice(i,i+250));if(error)throw error}
 notice('تم استيراد '+pending.length+' سجلًا');await refresh();
}

async function onSubmit(ev){
 const form=ev.target;if(!(form instanceof HTMLFormElement))return;ev.preventDefault();
 if(state.busy)return;state.busy=true;
 try{
  if(form.id==='login-form'){const {error}=await db.auth.signInWithPassword({email:val('email'),password:val('password')});if(error)throw error;await check();if(state.teacher)await refresh();else renderUnauthorized()}
  else if(form.id==='register-form'){const {error}=await db.auth.signUp({email:val('email'),password:val('password')});if(error)throw error;notice('تم تقديم التسجيل. افحصي بريدك لتأكيد الحساب، ثم تُعتمد صلاحية المعلمة.');renderLogin()}
  else if(form.id==='student-form'){const raw=await addStudent(clean(val('student-name')),val('student-class'));await refresh();showLink(raw)}
  else if(form.id==='course-form'){const {error}=await db.from('courses').insert({title:clean(val('course-name')),semester:Number(val('course-term'))});if(error)throw error;await refresh()}
  else if(form.id==='class-form'){const {error}=await db.from('classes').insert({grade:clean(val('class-grade')),section:clean(val('class-section')),semester:Number(val('class-term')),course_id:val('class-course')||null});if(error)throw error;await refresh()}
  else if(form.id==='question-form'){
   const type=val('q-type'),lines=val('q-options').split(/\r?\n/).map(clean).filter(Boolean),answers=val('q-answer');
   let opts=null,correct=null;
   if(type==='choice'){opts=lines;correct=clean(answers);if(!lines.includes(correct))throw Error('الإجابة الصحيحة يجب أن تكون أحد الخيارات')}
   else if(type==='text'){correct=clean(answers);if(!correct)throw Error('أدخلي الإجابة الصحيحة')}
   else if(type==='order'){opts=lines;correct=lines;if(lines.length<2)throw Error('أضيفي عنصرين على الأقل')}
   else if(type==='match'){correct=Object.fromEntries(lines.map(s=>s.split('|').map(clean)).filter(x=>x.length===2&&x[0]&&x[1]));opts={left:Object.keys(correct),right:Object.values(correct)};if(Object.keys(correct).length<2)throw Error('اكتبي أزواج المطابقة بصيغة: اليسار|اليمين')}
   const changes={course_id:val('q-course'),period:Number(val('q-period')),unit:clean(val('q-unit')),skill:clean(val('q-skill')),learning_mode:val('q-mode'),question_type:type,question:clean(val('q-text')),options:opts,correct_answer:correct,media_url:val('q-media')||null};const idEdit=val('q-id');const {error}=idEdit?await db.from('questions').update(changes).eq('id',idEdit):await db.from('questions').insert(changes);if(error)throw error;await refresh();
  }else if(form.id==='assignment-form'){
   const chosen=[...id('a-questions').selectedOptions].map(x=>x.value),course=val('a-course'),period=Number(val('a-period')),sem=Number(val('a-semester'));
   if(!chosen.length)throw Error('حددي سؤالًا واحدًا على الأقل');
   if(chosen.some(k=>!state.data.questions.some(q=>q.id===k&&q.course_id===course&&q.period===period)))throw Error('اختاري أسئلة المقرر والفترة نفسها');
   const st=val('a-student'),cl=val('a-class'),target=cl?(state.data.enrollments.filter(x=>x.class_id===cl&&!x.end_at).map(x=>x.student_id)):st?[st]:[];
   if(!target.length)throw Error('اختاري طالبة أو شعبة بها طالبات');
   const rows=target.map(student_id=>({student_id,course_id:course,title:clean(val('a-title')),period,semester:sem}));
   const {data:ass,error}=await db.from('assignments').insert(rows).select('id');if(error)throw error;
   const links=ass.flatMap(a=>chosen.map(question_id=>({assignment_id:a.id,question_id})));
   const {error:le}=await db.from('assignment_questions').insert(links);if(le)throw le;
   await refresh();notice('تم الإسناد إلى '+target.length+' طالبة');
  }else if(form.id==='grade-form'){
   const absent=id('g-absent').checked,score=Number(val('g-score')),max=Number(val('g-max'));
   if(!absent&&(!val('g-score')||!max||score<0||score>max))throw Error('راجعي الدرجة والدرجة الكلية');
   const {error}=await db.from('grade_records').insert({student_id:val('g-student'),course_id:val('g-course'),semester:Number(val('g-semester')),period:Number(val('g-period')),kind:val('g-kind'),score:absent?null:score,max_score:absent?null:max,absent});if(error)throw error;await refresh();
  }
 }catch(ex){handleErr(ex)}finally{state.busy=false}
}
async function onClick(ev){
 const b=ev.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
 if(state.busy)return;state.busy=true;
 try{
  if(action==='home'){history.replaceState(null,'',location.pathname);state.token=null;renderHome()}
  else if(action==='login')renderLogin();
  else if(action==='register')renderRegister();
  else if(action==='logout'){await db.auth.signOut();state.user=null;state.teacher=false;renderHome()}
  else if(action==='retry-role'){await check();if(state.teacher)await refresh();else notice('لم تُعتمد صلاحية المعلمة بعد',true)}
  else if(action==='tab'){state.tab=b.dataset.tab;renderAdmin()}
  else if(action==='refresh')await refresh();
  else if(action==='import-roster')await importRoster();
  else if(action==='import-grades')await importGrades();
  else if(action==='make-link'){const raw=token(),hash=await enc(raw);const {error}=await db.from('students').update({token_hash:hash}).eq('id',b.dataset.id);if(error)throw error;showLink(raw)}
  else if(action==='toggle-student'){const s=names().find(x=>x.id===b.dataset.id);const {error}=await db.from('students').update({active:!s.active}).eq('id',s.id);if(error)throw error;await refresh()}
  else if(action==='toggle-assignment'){const a=state.data.assignments.find(x=>x.id===b.dataset.id);const {error}=await db.from('assignments').update({active:!a.active}).eq('id',a.id);if(error)throw error;await refresh()}
  else if(action==='edit-question'){
   const q=state.data.questions.find(x=>x.id===b.dataset.id);if(!q)throw Error('السؤال غير موجود');
   id('q-id').value=q.id;id('q-course').value=q.course_id;id('q-period').value=String(q.period||1);id('q-unit').value=q.unit||'';id('q-skill').value=q.skill||'';id('q-mode').value=q.learning_mode;id('q-type').value=q.question_type;id('q-text').value=q.question;id('q-media').value=q.media_url||'';
   id('q-options').value=q.question_type==='match'?Object.entries(q.correct_answer||{}).map(([a,b])=>a+'|'+b).join('\n'):Array.isArray(q.options)?q.options.join('\n'):'';
   id('q-answer').value=q.question_type==='order'||q.question_type==='match'?'':typeof q.correct_answer==='string'?q.correct_answer:'';
   window.scrollTo({top:0,behavior:'smooth'});notice('عدّلي السؤال ثم اضغطي حفظ السؤال');
  }
  else if(action==='delete-question'){if(!confirm('هل تريدين حذف السؤال؟ قد يكون مسندًا لطالبات.'))return;const {error}=await db.from('questions').delete().eq('id',b.dataset.id);if(error)throw error;await refresh()}
  else if(action==='rename-course'){const c=courses().find(x=>x.id===b.dataset.id),name=prompt('مسمى المقرر الجديد:',c.title);if(!name)return;const {error}=await db.from('courses').update({title:clean(name)}).eq('id',c.id);if(error)throw error;await refresh()}
  else if(action==='transfer'){const s=names().find(x=>x.id===b.dataset.id);const answer=prompt('أدخلي معرف الشعبة الجديدة من قائمة الشعب أدناه:\n'+classes().map(c=>classLabel(c)+' : '+c.id).join('\n'));if(!answer)return;if(!classes().some(c=>c.id===answer))throw Error('الشعبة غير موجودة');await db.from('enrollments').update({end_at:new Date().toISOString()}).eq('student_id',s.id).is('end_at',null);const {error}=await db.from('enrollments').insert({student_id:s.id,class_id:answer,start_at:new Date().toISOString(),end_at:null});if(error)throw error;await refresh()}
  else if(action==='back-admin')await refresh();
  else if(action==='copy-url') {await navigator.clipboard.writeText(b.dataset.url);notice('تم النسخ')}
  else if(action==='portal')await studentPortal();
  else if(action==='open-assignment')await loadAssignment(b.dataset.id);
  else if(action==='mode'){await saveDraft();state.mode=b.dataset.mode;state.answers={...(state.drafts.find(x=>x.learning_mode===state.mode)?.answers||{})};renderPlayer()}
  else if(action==='speak'){if(!('speechSynthesis' in window))throw Error('القراءة الصوتية غير متاحة في هذا المتصفح');const u=new SpeechSynthesisUtterance(b.dataset.text);u.lang='ar-SA';speechSynthesis.speak(u)}
  else if(action==='up'||action==='down'){const q=state.qs.find(q=>q.id===b.dataset.id),arr=[...(state.answers[q.id]||q.options||[])],i=Number(b.dataset.i),j=i+(action==='up'?-1:1);if(j>=0&&j<arr.length){[arr[i],arr[j]]=[arr[j],arr[i]];state.answers[q.id]=arr;renderPlayer()}}
  else if(action==='save-answers'){await saveDraft();notice('تم حفظ الإجابات')}
  else if(action==='submit-attempt'){if(!confirm('هل تريدين تصحيح هذه المحاولة؟'))return;const r=await api('submit',{assignment_id:state.assignment.id,mode:state.mode,answers:state.answers});renderResult(r)}
  else if(action==='retry'){await loadAssignment(state.assignment.id)}
  else if(action==='print')window.print();
  else if(action==='export-csv'||action==='export-excel'){const rows=[['الطالبة','الشعبة','قبلي %','بعدي %','التغير','المحاولات','أفضل نتيجة','الغياب'],...reportData().map(r=>[r.name,r.cl,r.pre,r.post,r.improvement,r.tries,r.best,r.absence])];if(action==='export-csv')download('tamakkun-report.csv',toCSV(rows));else{const XLSX=await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),'قياس الأثر');XLSX.writeFile(wb,'tamakkun-report.xlsx')}}
  else if(action==='student-back'){history.replaceState(null,'',location.pathname);state.token=null;renderHome()}
 }catch(ex){handleErr(ex)}finally{state.busy=false}
}
async function saveDraft(){if(!state.assignment)return;await api('save',{assignment_id:state.assignment.id,mode:state.mode,answers:state.answers});let d=state.drafts.find(x=>x.learning_mode===state.mode);if(d)d.answers={...state.answers};else state.drafts.push({learning_mode:state.mode,answers:{...state.answers}})}
app.addEventListener('submit',onSubmit);
app.addEventListener('click',onClick);
app.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.dataset.filter){state.reportFilter[t.dataset.filter]=t.value;renderAdmin();return}
 if(t.dataset.answer)state.answers[t.dataset.answer]=t.value;
 if(t.dataset.match){const q=t.dataset.match;state.answers[q]={...(state.answers[q]||{}),[t.dataset.left]:t.value}}
});
app.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.answer&&t.type==='text')state.answers[t.dataset.answer]=t.value});
let drag=null;
app.addEventListener('dragstart',ev=>{const li=ev.target.closest('li[data-question]');if(li)drag={id:li.dataset.question,index:Number(li.dataset.i)}});
app.addEventListener('dragover',ev=>{if(ev.target.closest('li[data-question]'))ev.preventDefault()});
app.addEventListener('drop',ev=>{const li=ev.target.closest('li[data-question]');if(!li||!drag||li.dataset.question!==drag.id)return;ev.preventDefault();const q=state.qs.find(q=>q.id===drag.id);const arr=[...(state.answers[q.id]||q.options||[])];const [item]=arr.splice(drag.index,1);arr.splice(Number(li.dataset.i),0,item);state.answers[q.id]=arr;drag=null;renderPlayer()});
async function init(){try{const hash=location.hash.match(/^#s=([0-9a-f]{64})$/);if(hash){state.token=hash[1];await studentPortal();return}await check();if(state.teacher)await refresh();else if(state.user)renderUnauthorized();else renderHome()}catch(ex){handleErr(ex);renderHome()}}
init();
