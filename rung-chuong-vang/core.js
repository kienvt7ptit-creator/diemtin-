(function(root) {
  'use strict';
  const LEVELS = ['basic','intermediate','advanced'];
  const ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const isText = (x,max=10000) => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
  const safeUrl = x => {try {const u=new URL(x);return u.protocol==='https:' && !u.username && !u.password;} catch{return false;}};
  function validatePackage(p) {
    const errors=[]; const add=(path,msg)=>errors.push(`${path}: ${msg}`);
    if(!isObj(p)) return ['Gốc JSON phải là một đối tượng.'];
    if(p.schema_version!=='1.0') add('schema_version','chỉ hỗ trợ "1.0".');
    for(const key of ['course_id','title']) if(!isText(p[key],200) || (key==='course_id'&&!ID.test(p[key]))) add(key,key==='course_id'?'dùng 1–100 chữ, số, dấu chấm, gạch dưới hoặc gạch ngang; bắt đầu bằng chữ/số.':'cần nội dung, tối đa 200 ký tự.');
    if(p.project_id!==null && !(typeof p.project_id==='string'&&ID.test(p.project_id))) add('project_id','cần mã hợp lệ hoặc null.');
    if(typeof p.is_demo!=='boolean') add('is_demo','cần true hoặc false.');
    if(!p.is_demo && !p.project_id) add('project_id','bắt buộc với nội dung dự án thật.');
    if(!Array.isArray(p.source_documents)||p.source_documents.length>100) add('source_documents','cần danh sách, tối đa 100 tài liệu.');
    else {
      if(!p.is_demo&&!p.source_documents.length) add('source_documents','nội dung dự án thật cần ít nhất một nguồn.');
      p.source_documents.forEach((d,i)=>{
        const path=`source_documents[${i}]`;
        if(!isObj(d)){add(path,'cần đối tượng có id, title, url và effective_date.');return;}
        if(!ID.test(d.id||'')) add(path+'.id','cần mã nguồn hợp lệ.');
        if(!isText(d.title,300)) add(path+'.title','cần tên tài liệu, tối đa 300 ký tự.');
        if(d.url!==null&&!safeUrl(d.url)) add(path+'.url','cần HTTPS hoặc null với tài liệu nội bộ.');
        if(d.effective_date!==null && (!/^\d{4}-\d{2}-\d{2}$/.test(d.effective_date||'')||!Number.isFinite(Date.parse(d.effective_date))||new Date(d.effective_date).toISOString().slice(0,10)!==d.effective_date)) add(path+'.effective_date','cần ngày hợp lệ YYYY-MM-DD hoặc null.');
      });
      if(new Set(p.source_documents.map(d=>d?.id)).size!==p.source_documents.length) add('source_documents','id tài liệu không được trùng.');
    }
    if(!Array.isArray(p.lessons)||!p.lessons.length||p.lessons.length>50) {add('lessons','cần 1–50 bài học.');return errors;}
    const ids=new Set(),questions=new Set();let prev=-1,total=0;
    p.lessons.forEach((l,i)=>{
      const path=`lessons[${i}]`;
      if(!isObj(l)){add(path,'cần một đối tượng bài học.');return;}
      if(!ID.test(l.lesson_id||'')) add(path+'.lesson_id','cần mã bài học hợp lệ.');
      if(ids.has(l.lesson_id)) add(path+'.lesson_id','mã bài học bị trùng.');ids.add(l.lesson_id);
      ['title','objective','summary'].forEach(k=>{if(!isText(l[k],k==='summary'?20000:500)) add(path+'.'+k,'cần nội dung hợp lệ.');});
      const lev=LEVELS.indexOf(l.level);
      if(lev<0) add(path+'.level','chỉ nhận basic, intermediate, advanced.');
      else if(lev<prev) add(path+'.level','xếp bài theo basic → intermediate → advanced.');
      prev=lev;
      if(!isObj(l.video)) add(path+'.video','cần đối tượng video, có thể để status=pending.');
      else {
        if(!['pending','ready'].includes(l.video.status)) add(path+'.video.status','chỉ nhận pending hoặc ready.');
        if(l.video.status==='ready'&&!safeUrl(l.video.url)) add(path+'.video.url','video ready cần URL HTTPS.');
        if(l.video.url!==null&&!safeUrl(l.video.url)) add(path+'.video.url','cần URL HTTPS hoặc null.');
        if(l.video.caption_url!==null&&!safeUrl(l.video.caption_url)) add(path+'.video.caption_url','cần URL HTTPS tới phụ đề WebVTT hoặc null.');
        if(!['9:16','16:9','1:1'].includes(l.video.aspect_ratio)) add(path+'.video.aspect_ratio','chỉ nhận 9:16, 16:9 hoặc 1:1.');
      }
      if(!Array.isArray(l.quiz)||!l.quiz.length||l.quiz.length>30){add(path+'.quiz','cần 1–30 câu hỏi.');return;}
      total+=l.quiz.length;
      l.quiz.forEach((q,j)=>{
        const qp=`${path}.quiz[${j}]`;
        if(!isObj(q)){add(qp,'cần đối tượng câu hỏi.');return;}
        if(!ID.test(q.question_id||'')) add(qp+'.question_id','cần mã câu hỏi hợp lệ.');
        if(questions.has(q.question_id)) add(qp+'.question_id','mã câu hỏi bị trùng trong khóa.');questions.add(q.question_id);
        for(const k of ['prompt','explanation','source_ref']) if(!isText(q[k],6000)) add(qp+'.'+k,'cần nội dung, tối đa 6000 ký tự.');
        if(!p.is_demo&&Array.isArray(p.source_documents)&&!p.source_documents.some(d=>d?.id===q.source_ref)) add(qp+'.source_ref','phải trùng id của một tài liệu nguồn.');
        if(!Array.isArray(q.choices)||q.choices.length<2||q.choices.length>6){add(qp+'.choices','cần 2–6 đáp án.');return;}
        const choices=new Set();q.choices.forEach((c,k)=>{
          if(!isObj(c)||!ID.test(c.id||'')||!isText(c.text,2000)) add(`${qp}.choices[${k}]`,'cần id hợp lệ và text, tối đa 2000 ký tự.');
          if(choices.has(c?.id)) add(qp+'.choices','id đáp án bị trùng.');choices.add(c?.id);
        });
        if(typeof q.correct_choice_id!=='string'||!choices.has(q.correct_choice_id)) add(qp+'.correct_choice_id','phải khớp id của một đáp án.');
      });
    });
    if(total>1000) add('lessons','tối đa 1.000 câu hỏi trong một gói.');
    if(!isObj(p.publishing)||!['draft','ready','published'].includes(p.publishing.status)||!Array.isArray(p.publishing.platforms)||!p.publishing.platforms.every(x=>isText(x,100))||typeof p.publishing.approved_by_user!=='boolean') add('publishing','cần status (draft/ready/published), platforms (danh sách) và approved_by_user (true/false).');
    return errors;
  }
  function emptyState(){return {version:1,selected:root.SALES_DEMO.course_id,packages:[],records:{},session:null};}
  function getRecord(state,course,lesson){return state.records[JSON.stringify([course.course_id,lesson.lesson_id])]||{best:0,attempts:0,passed:false,answers:{}};}
  function putRecord(state,course,lesson,record){state.records[JSON.stringify([course.course_id,lesson.lesson_id])]=record;}
  function available(state,course,index){return index===0||course.lessons.slice(0,index).every(l=>getRecord(state,course,l).passed);}
  function threshold(lesson){return Math.ceil(lesson.quiz.length*.75);}
  function startSession(state,course,lesson,review=false,options={}){
    const i=course.lessons.indexOf(lesson);if(i<0||!available(state,course,i)) throw new Error('Bài học chưa được mở khóa.');
    const record=getRecord(state,course,lesson);
    const ids=lesson.quiz.filter(q=>!review||record.answers[q.question_id]===false).map(q=>q.question_id);
    if(!ids.length) throw new Error('Bài này không có câu sai cần ôn.');
    const durationMs=Math.max(15000,Math.min(120000,(Number(options.seconds)||30)*1000));
    state.session={courseId:course.course_id,lessonId:lesson.lesson_id,review,ids,index:0,answers:[],game:!!options.game,timed:!!options.timed&&!review,durationMs,deadline:options.timed&&!review?Date.now()+durationMs:null,points:0,streak:0,maxStreak:0,qStart:Date.now(),timeMs:0};return state.session;
  }
  function answer(state,course,choiceId){
    const s=state.session;if(!s||s.courseId!==course.course_id) throw new Error('Chưa bắt đầu bài.');
    const lesson=course.lessons.find(l=>l.lesson_id===s.lessonId), q=lesson?.quiz.find(q=>q.question_id===s.ids[s.index]);
    if(!q||(choiceId!==null&&!q.choices.some(c=>c.id===choiceId))) throw new Error('Đáp án không hợp lệ.');
    if(choiceId===null&&(!s.timed||Date.now()<s.deadline)) throw new Error('Câu hỏi chưa hết giờ.');
    if(s.answers[s.index]) throw new Error('Câu này đã được trả lời.');
    const expired=s.timed&&Date.now()>=s.deadline;
    const correct=!expired&&choiceId===q.correct_choice_id;
    s.streak=correct?s.streak+1:0;s.maxStreak=Math.max(s.maxStreak,s.streak);
    const dur=s.durationMs||30000,used=s.timed?dur-(s.deadline-Date.now()):Date.now()-(s.qStart||Date.now());s.timeMs=(s.timeMs||0)+Math.max(0,Math.min(dur,used));
    const earned=correct?(s.game?500+(s.timed?Math.max(0,Math.min(500,Math.round((s.deadline-Date.now())/(s.durationMs||30000)*500))):500)+Math.min(s.streak-1,5)*50:0):0;
    s.points+=earned;s.answers[s.index]={choiceId:expired?null:choiceId,correct,earned};
    const r=getRecord(state,course,lesson);r.answers[q.question_id]=correct;putRecord(state,course,lesson,r);return correct;
  }
  function next(state,course){
    const s=state.session;if(!s||!s.answers[s.index])throw new Error('Hãy chọn một đáp án trước.');
    if(s.index<s.ids.length-1){s.index++;s.qStart=Date.now();s.deadline=s.timed?Date.now()+(s.durationMs||30000):null;return null;}
    const lesson=course.lessons.find(l=>l.lesson_id===s.lessonId),score=s.answers.filter(a=>a.correct).length;
    const result={score,total:s.ids.length,review:s.review,lessonId:s.lessonId,passed:score>=threshold(lesson),game:s.game,points:s.points,maxStreak:s.maxStreak,timed:s.timed,timeMs:Math.round(s.timeMs||0)};
    const r=getRecord(state,course,lesson);
    if(!s.review){r.best=Math.max(r.best,score);r.bestPoints=Math.max(r.bestPoints||0,s.points);r.attempts++;r.passed=r.passed||result.passed;putRecord(state,course,lesson,r);}
    state.session=null;return result;
  }
  function wrongCount(state,course){return course.lessons.reduce((n,l)=>n+l.quiz.filter(q=>getRecord(state,course,l).answers[q.question_id]===false).length,0);}
  function clearCourse(state,id){for(const key of Object.keys(state.records)){try{if(JSON.parse(key)[0]===id)delete state.records[key];}catch{delete state.records[key];}}if(state.session?.courseId===id)state.session=null;}
  const api={LEVELS,safeUrl,validatePackage,emptyState,getRecord,putRecord,available,threshold,startSession,answer,next,wrongCount,clearCourse};
  root.SalesCore=api;
})(typeof window==='undefined'?globalThis:window);
