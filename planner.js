/* One project drawer shared by map, settings and project details. */
(() => {
    'use strict';
    const $=id=>document.getElementById(id);
    const dlg=$('flow-dialog'),box=$('flow-body'),picker=$('flow-project'),msg=$('flow-msg'),save=$('flow-save');
    const node=(tag,cls='',text='')=>{
        const n=document.createElement(tag);
        n.className=cls;n.textContent=text;return n;
    };
    function button(text,run,cls='light-btn'){
        const b=node('button',cls,text);
        b.type='button';b.onclick=run;return b;
    }
    function select(items,value,label,run){
        const sel=node('select');
        for(const [id,title] of Object.entries(items))sel.add(new Option(title,id));
        sel.value=value;sel.setAttribute('aria-label',label);sel.onchange=()=>run(sel.value);
        return sel;
    }
    function field(text,control){
        const wrap=node('label','flow-field',text);wrap.append(control);return wrap;
    }
    function face(key){
        if(key==='me')return node('span','flow-self','我');
        const i=node('img','flow-face');
        i.alt='';i.src=faceSrc(key);
        return i;
    }
    const colors={hydrogen:'总管沟通 · 梳理需求、解释进度',astra:'复杂工程 · 架构设计与技术复核',sol:'常规开发 · 实现与回归测试',neon:'网页研究 · 资料检索与初稿',dsh:'独立核对 · 排障与逻辑检查'};
    const scope={hydrogen:'独立桌面操作仍由你控制',astra:'只在获准的目录与阶段写入',sol:'只在获准的目录与阶段写入',neon:'只接收资料，不操作本地文件',dsh:'反重力项目默认只读'};
    // The production editor is reused below. Project data, milestones and the
    // rehearsal stay in this document. No live gateway or storage is attached.
    const people={hydrogen:'Hydrogen',astra:'Astra 6.3',sol:'Sol 6.2',neon:'Neon',dsh:'DeepSeek',me:'我'};
    const defaults={
      steps:[['需求与验收标准','plan','hydrogen','me'],['方案设计','plan','astra','hydrogen'],['制作与测试','build','sol','astra'],['独立复核','review','astra','me'],['交付验收','deliver','hydrogen','me']].map(([label,kind,owner,supervisor])=>({label,kind,owner,supervisor})),
      backup:{hydrogen:'astra',astra:'hydrogen',sol:'astra',neon:'hydrogen',dsh:'sol'}
    };
    const data={people,defaults,access:{follow:'默认推进',talk:'仅讨论',make:'允许制作',ship:'允许交付'},
      cadences:{all:'每步验收',key:'关键节点',final:'只看成品'},kinds:{plan:'规划',build:'制作',review:'检查',deliver:'交付'}};
    const examples=[['古树办公室 · 制作作品展厅','让朋友点开链接就能参观办公室，在手机上看短片、读手册。','key'],
                    ['整理项目资料包','整理六份读物和原始图表，验证链接和页码，保留原始文件。','final']];
    const configs=examples.map(([title,goal,cadence],i)=>{
      picker.add(new Option(title,i));
      return {...structuredClone(defaults),goal,cadence,current:0,access:'follow'};
    });
    let cfg=configs[0],editor='',opened=0,pane='plan',cursor=0;
    const tabs=[...dlg.querySelectorAll('[data-pane]')];
    // Matches project_flow.milestones, including the handoff before delivery.
    function milestones({steps,cadence,access}){
      const last=steps.length-1;
      if(cadence==='all')return steps.map((_,i)=>i);
      const gates=new Set([last&&steps[last].kind==='deliver'&&access==='follow'?last-1:last]);
      steps.forEach((s,i)=>{if(i&&s.kind==='deliver')gates.add(i-1)});
      if(cadence==='key'){
        let plan=-1;
        for(let i=0;i<steps.length;i++){
          if(steps[i].kind==='build'){gates.add(i);break}
          if(steps[i].kind==='plan')plan=i;
        }
        if(plan>=0)gates.add(plan);
      }
      return [...gates].sort((a,b)=>a-b);
    }
    const error=()=>cfg.steps.findIndex(s=>!s.label.trim()||s.owner!=='me'&&s.owner===s.supervisor);
    function changed(){
      const bad=error();
      if(pane==='preview')return;
      save.disabled=bad>=0;
      msg.textContent=bad>=0?'请核对第 '+(bad+1)+' 步的名称和分工':editor==='batch'?'选择步骤后可批量调整分工':cfg.steps.length+' 步 · '+milestones(cfg).length+' 个验收节点';
    }
    function switchPane(next){
      if(next==='preview'&&error()!==-1){
        editor='edit';opened=error();pane='plan';render();
        box.querySelector('.flow-step[open] input')?.focus();return;
      }
      editor='';pane=next;cursor=cfg.current;render();
    }
    $('planBtn').onclick=()=>{dlg.showModal();switchPane('plan')};
    $('flow-close').onclick=()=>dlg.close();
    dlg.addEventListener('click',e=>{
      if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close();
    });
    picker.onchange=()=>{cfg=configs[+picker.value];opened=cfg.current;switchPane('plan')};
    for(const b of tabs)b.onclick=()=>{if(pane!==b.dataset.pane)switchPane(b.dataset.pane)};
    save.onclick=()=>{
      if(pane!=='preview')return switchPane('preview');
      if(cursor===cfg.steps.length || blocked(cfg.steps[cursor])){
        opened=Math.min(cursor,cfg.steps.length-1);switchPane('plan');return;
      }
      cursor++;render();
    };
    function render(){
      tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.pane===pane));
      box.replaceChildren();box.scrollTop=0;
      save.hidden=editor==='batch';save.textContent='预览执行流程';save.disabled=false;
      if(pane==='preview'){preview();return}
      changed();
      if(pane==='team')team();else plan();
    }
    function blocked(step){
      if(cfg.access==='talk'&&['build','deliver'].includes(step.kind))return '仅讨论，不能制作或交付。';
      if(cfg.access==='make'&&step.kind==='deliver')return '当前仅允许制作，正式交付前需要你授权。';
      if(['neon','dsh'].includes(step.owner)&&['build','deliver'].includes(step.kind))
          return '这位成员不能直接写入本地工程，请指定有权限的人接手。';
      return '';
    }
    function preview(){
      const gates=milestones(cfg),done=cursor===cfg.steps.length,cur=cfg.steps[cursor],why=done?'':blocked(cur);
      const summary=node('div','dry-intro');
      summary.append(node('strong','',data.cadences[cfg.cadence]+' · '+gates.length+' 个验收节点'));
      if(cfg.goal.trim())summary.append(node('p','',cfg.goal));
      box.append(summary);
      const walk=node('ol','dry-run');
      cfg.steps.forEach((s,i)=>{
        const row=node('li','dry-step');
        const lead=node('div','dry-title');
        lead.append(node('span','flow-number',String(i+1).padStart(2,'0')),face(s.owner),node('strong','',s.label));
        if(gates.includes(i))lead.append(node('small','gate','我验收'));
        row.append(lead,node('p','pair',people[s.owner]+' 负责 · '+people[s.supervisor]+' 监督'));
        if(i<cfg.current)row.dataset.prior='true';
        else if(i<cursor)row.dataset.passed='true';
        if(i===cursor){
          row.setAttribute('aria-current','step');
          const person=cfg.backup[s.owner];
          if(person){
            const swap=button('改由 '+people[person]+' 接替',()=>{
              assign(s,person);opened=i;render();
            },'flow-link');
            row.append(swap);
          }
          if(why)row.append(node('p','stop',why));
          else if(gates.includes(i))row.append(node('p','await','本步完成后，等你确认再继续。'));
        }
        walk.append(row);
      });
      box.append(walk);
      if(cursor>cfg.current)box.append(button('重新演练',()=>{cursor=cfg.current;render()},'flow-link'));
      save.textContent=done||why?'返回分工':gates.includes(cursor)?'模拟确认':'演示下一步';
      msg.textContent=done?'演练结束 · 未执行真实任务':why?'演练暂停':(cursor+1)+' / '+cfg.steps.length+' · '+(gates.includes(cursor)?'等待验收':'按分工推进');
      if(!done&&cursor>cfg.current)box.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',behavior:'instant'});
    }


    function redraw(){
        const top=editor==='batch'?0:box.scrollTop;
        render();box.scrollTop=top;
    }
    // The recommended AI appears first. All other roles keep a consistent order.
    const order=['astra','hydrogen','sol','neon','dsh','me'];
    function ranked(first='',omit=[]){
        const ids=first&&first!=='me'?[first,...order.filter(x=>x!==first)]:order;
        return Object.fromEntries(ids.filter(id=>data.people[id]&&!omit.includes(id)).map(id=>[id,data.people[id]]));
    }
    function assign(s,o){
        s.owner=o;
        if(s.supervisor===o)s.supervisor='me';
    }
    function quickOwner(){
        if(cfg.perStep || !cfg.steps.every(s=>s.owner===cfg.steps[0].owner))return '';
        return cfg.steps.some(s=>s.byStep)||cfg.steps.every(s=>s.supervisor==='me')?cfg.steps[0].owner:'';
    }
    function quickAssign(owner){
        const previous=quickOwner();
        for(const s of cfg.steps){
            if(owner){
                if(!previous)s.byStep={owner:s.owner,supervisor:s.supervisor};
                s.owner=owner;s.supervisor='me';
            }else{
                // Legacy single-owner plans have no saved distribution.
                const pair=s.byStep||data.defaults.steps.find(d=>d.kind===s.kind&&d.label===s.label)
                    ||data.defaults.steps.find(d=>d.kind===s.kind);
                if(pair){s.owner=pair.owner;s.supervisor=pair.supervisor}
                delete s.byStep;
            }
        }
        delete cfg.perStep;
        if(!owner&&quickOwner())cfg.perStep=true;
        redraw();
    }
    function dismissTools(){
        const menu=$('step-menu');
        if(!menu||menu.hidden)return false;
        menu.hidden=true;
        $('step-tools').setAttribute('aria-expanded','false');
        return true;
    }
    dlg.addEventListener('click',e=>{if(!e.target.closest('.step-tools'))dismissTools()});
    dlg.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&dismissTools()){e.preventDefault();e.stopPropagation();$('step-tools').focus()}
    });
    function tools(head){
        if(editor){
            head.append(button(editor==='batch'?'取消':'完成',()=>{editor='';redraw()},'flow-link'));
            return;
        }
        const group=node('div','step-tools'),menu=node('div','step-menu');
        menu.id='step-menu';menu.hidden=true;
        const toggle=button('•••',()=>{
            if(dismissTools())return;
            menu.hidden=false;toggle.setAttribute('aria-expanded','true');
        },'step-toggle');
        toggle.id='step-tools';
        toggle.setAttribute('aria-label','管理项目流程');
        toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',menu.id);
        const add=button('添加步骤',()=>{
            const s={label:'新增步骤',kind:'plan',owner:cfg.steps[cfg.current].owner,supervisor:'me'};
            cfg.steps.push(s);opened=cfg.steps.length-1;editor='edit';redraw();
            const target=box.querySelector('.flow-step[open] input');
            target.scrollIntoView({block:'center'});target.focus();target.select();
        });
        add.disabled=cfg.steps.length>=10;
        menu.append(add,button('编辑与排序',()=>{editor='edit';opened=opened<0?cfg.current:opened;redraw()}),
            button('多选分工',()=>{editor='batch';redraw()}),button('恢复推荐分工',()=>{
                if(!confirm('用推荐流程替换当前步骤？只影响本页演示。')){dismissTools();return}
                cfg.steps=structuredClone(data.defaults.steps);delete cfg.perStep;cfg.current=opened=0;redraw();
            }));
        group.append(toggle,menu);head.append(group);
    }
    function batch(){
        const checks=[],list=node('div','step-checks'),bar=node('div','flow-between');
        const all=button('全选',()=>{
            const value=checks.some(n=>!n.checked);
            for(const n of checks)n.checked=value;
            refresh();
        },'flow-link');
        const count=node('span','flow-sub');
        bar.append(count,all);
        const choices=node('div','flow-row');
        const owner=select({'':'保持原样',...ranked()},'','批量负责人',refresh);
        const supervisor=select({'':'保持原样',...ranked()},'','批量监督人',refresh);
        choices.append(field('负责人',owner),field('监督人',supervisor));
        const run=button('应用到所选步骤',()=>{
            checks.forEach((c,i)=>{
                if(!c.checked)return;
                const s=cfg.steps[i];
                if(owner.value)assign(s,owner.value);
                if(supervisor.value)s.supervisor=supervisor.value;
            });
            opened=checks.findIndex(c=>c.checked);editor='';redraw();
        },'light-btn');
        const hint=node('span','flow-sub');hint.setAttribute('role','status');
        function refresh(){
            const n=checks.filter(c=>c.checked).length;
            const conflict=checks.some((c,i)=>c.checked&&supervisor.value&&supervisor.value!=='me'&&supervisor.value===(owner.value||cfg.steps[i].owner));
            const self=checks.some((c,i)=>c.checked&&owner.value&&owner.value!=='me'&&owner.value===cfg.steps[i].supervisor);
            count.textContent='已选 '+n+' 步';all.textContent=n===checks.length?'取消全选':'全选';
            hint.textContent=conflict?'同一位 AI 不能监督自己。':self&&!supervisor.value?'同一位 AI 兼任时，由你监督。':'';
            run.disabled=!n||(!owner.value&&!supervisor.value)||conflict;
        }
        cfg.steps.forEach(s=>{
            const label=node('label','batch-choice'),check=node('input');
            check.type='checkbox';check.onchange=refresh;checks.push(check);
            const text=node('div','flow-step-name');
            text.append(node('strong','',s.label),node('small','',data.people[s.owner]+' 负责 · '+data.people[s.supervisor]+' 监督'));
            label.append(check,text);list.append(label);
        });
        const controls=node('div','flow-buttons');controls.append(run,hint);
        box.append(choices,controls,bar,list);refresh();
    }
    function editStage(panel,s,i,label){
        const name=node('input');name.maxLength=26;name.value=s.label;name.oninput=()=>{s.label=name.value;label.textContent=name.value;changed()};
        const meta=node('div','flow-row');
        meta.append(field('步骤名',name),field('阶段类型',select(data.kinds,s.kind,s.label+'类型',v=>{s.kind=v;changed()})));
        const bar=node('div','flow-buttons');
        function move(by){
            const current=cfg.steps[cfg.current];
            cfg.steps.splice(i,1);cfg.steps.splice(i+by,0,s);
            cfg.current=cfg.steps.indexOf(current);opened=i+by;redraw();
            box.querySelector('.flow-step[open]').scrollIntoView({block:'nearest'});
        }
        if(i)bar.append(button('上移',()=>move(-1)));
        if(i+1<cfg.steps.length)bar.append(button('下移',()=>move(1)));
        if(cfg.steps.length>1)bar.append(button('移除此步',()=>{
            const current=cfg.steps[cfg.current];cfg.steps.splice(i,1);
            cfg.current=current===s?Math.min(i,cfg.steps.length-1):cfg.steps.indexOf(current);
            opened=cfg.current;redraw();
        }));
        panel.append(meta,bar);
    }
    function plan(){
        const title=node('div','flow-row');
        const people=ranked(),single=quickOwner();
        if(single)people[single]+=' 负责全部';
        const choice=select({'':'按步骤分工',...people},single,'快速分工',quickAssign);
        const accesses=Object.fromEntries(['follow','talk','make','ship'].filter(k=>data.access[k]).map(k=>[k,data.access[k]]));
        title.append(field('项目权限',select(accesses,cfg.access,'项目权限',v=>{cfg.access=v;redraw()})),field('快速分工',choice));
        const hints={follow:'按阶段推进，交付前等你确认。',talk:'仅讨论和检查，以下分工保留，禁止写入。',make:'仅可制作工作副本，正式目录只读。',ship:'交付阶段可写入获准的正式目录。'};
        box.append(title,node('p','flow-sub',hints[cfg.access]));
        const timing=node('div','review-timing');
        const cadence=select(data.cadences,cfg.cadence,'验收方式',v=>{cfg.cadence=v;redraw()});
        timing.append(field('验收方式',cadence),node('span','flow-sub',{
            key:'确认方向、首个样品和最终成品。',all:'每一步完成后，等你确认再继续。',final:'日常步骤自行推进，成品等你确认。'
        }[cfg.cadence]));
        box.append(timing);
        const brief=node('details','flow-brief'),desc=node('summary');
        desc.append(node('span','',cfg.goal?'目标与验收标准':'首棒 AI 整理目标与验收标准'),node('small','',cfg.goal?'查看':'可补充'));
        const goal=node('textarea');
        goal.rows=2;goal.maxLength=320;goal.placeholder='用自己的话补充即可，也可以留空。';
        goal.setAttribute('aria-label','补充项目目标与验收标准');
        goal.value=cfg.goal;goal.oninput=()=>{cfg.goal=goal.value;desc.firstChild.textContent=cfg.goal?'目标与验收标准':'首棒 AI 整理目标与验收标准';desc.lastChild.textContent=cfg.goal?'查看':'可补充';changed()};
        brief.append(desc,goal);box.append(brief);
        const head=node('div','flow-between flow-management');
        head.append(node('strong','',editor==='edit'?'编辑与排序':editor==='batch'?'多选分工':'项目流程'));
        tools(head);box.append(head);
        if(editor==='batch'){box.replaceChildren(head);batch();return}
        cfg.steps.forEach((s,i)=>{
            const row=node('details','flow-step');
            row.name='flow-stage';row.open=i===opened;row.dataset.current=i===cfg.current;
            row.ontoggle=()=>{if(row.open&&row.isConnected)opened=i};
            const summary=node('summary'),label=node('strong','',s.label);
            const title=node('div','flow-step-name');
            title.append(label,node('small','',data.people[s.owner]+' 负责 · '+data.people[s.supervisor]+' 监督'));
            summary.append(node('span','flow-number',String(i+1).padStart(2,'0')),title);
            if(i===cfg.current)summary.append(node('span','flow-now','当前'));
            summary.append(face(s.owner),node('i','flow-chevron'));
            const panel=node('div','flow-options');
            if(editor==='edit')editStage(panel,s,i,label);
            else{
                const persons=node('div','flow-row');
                const setOwner=o=>{assign(s,o);opened=i;redraw()};
                const fallback=data.defaults.steps.find(d=>d.label===s.label);
                const supervisors=ranked(fallback?.supervisor,s.owner==='me'?[]:[s.owner]);
                const lead=node('div','flow-field'),caption=node('div','flow-lead');
                const owner=select(ranked(fallback?.owner),s.owner,s.label+'负责人',setOwner);
                owner.id='flow-owner-'+i;
                const ownerLabel=node('label','','负责人');ownerLabel.htmlFor=owner.id;caption.append(ownerLabel);
                const backup=cfg.backup[s.owner];
                if(backup){
                    const swap=button(data.people[backup].split(' ')[0]+' 接替',()=>setOwner(backup),'flow-link swap-owner');
                    swap.title='改由 '+data.people[backup]+' 接替';
                    swap.setAttribute('aria-label',swap.title);caption.append(swap);
                }
                lead.append(caption,owner);
                persons.append(lead,field('监督人',select(supervisors,s.supervisor,s.label+'监督人',v=>{s.supervisor=v;opened=i;redraw()})));
                panel.append(persons);
            }
            if(cfg.current!==i)panel.append(button('设为当前',()=>{cfg.current=i;opened=i;redraw()},'flow-link'));
            row.append(summary,panel);box.append(row);
        });
    }
    function team(){
        for(const k of order.filter(id=>id!=='me')){
            const row=node('div','flow-person'),bio=node('div');
            bio.append(node('strong','',data.people[k]),node('p','',colors[k]),node('small','',scope[k]));
            const options=ranked(data.defaults.backup[k],[k,...(['sol','astra'].includes(k)?['dsh']:[])]);
            row.append(face(k),bio,field('接替人',select(options,cfg.backup[k],data.people[k]+'接替人',v=>{cfg.backup[k]=v;changed()})));
            box.append(row);
        }
        box.append(button('恢复推荐接替关系',()=>{cfg.backup=structuredClone(data.defaults.backup);redraw()},'flow-link'));
    }
})();
