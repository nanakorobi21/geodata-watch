'use strict';
const $=id=>document.getElementById(id);
let data,active='catalog',catId='all',page=1,detailId=null,returnHash='#catalog',returnScroll=0;
const S={q:'',region:'all',publisher:'all',access:'all',sort:'recent',reference:true,month:'all',kind:'all',evidenceKind:'all',empty:false,sourceQ:'',sourceStatus:'all'};
const L={all:'すべて',reference:'既存参考',new_dataset:'新規データ',new_version:'新版',catalog_added:'カタログ追加',data_update:'データ更新',format_update:'形式変更',access_update:'提供方法変更',correction:'修正・再処理',public:'公開',registration:'登録・アカウント',public_metadata:'メタデータ公開・条件要確認',restricted:'条件付き利用',unknown:'要確認',checked:'確認記録あり',planned:'監視候補',retrospective:'遡及調査',live:'実際の日次調査',completed:'完了',completed_partial:'部分調査',partial:'一部失敗',failed:'失敗',research_publication:'データ論文掲載',research_announcement:'研究・提供発表',paper_publication:'論文掲載日',announcement:'発表日',official_release:'正式公開日',catalog_entry:'カタログ追加日',access_change:'提供方法変更日',official_posting:'掲載日',research_paper:'研究論文',press_release:'プレスリリース・発表',release_notes:'リリースノート',catalog:'カタログ',official_statistics:'公的統計',official_research_data:'研究データ公開',news:'ニュース・関連情報',unspecified:'既存記録・未分類',news_context:'関連ニュースあり',active:'利用候補',retired:'提供終了',deprecated:'旧版・非推奨'};
const label=k=>L[k]||k;
const R={Global:'全球',Japan:'日本','Miyagi / Tohoku':'宮城・東北',Europe:'欧州',International:'複数国・地域',Pacific:'太平洋地域','United States':'米国',China:'中国',Australia:'オーストラリア',Oceania:'オセアニア',Africa:'アフリカ',Asia:'アジア',Other:'その他','Japan / Global':'日本・全球'};
const regionName=r=>R[r]||r;
const PN={'World Bank':'世界銀行','US Census Bureau':'米国国勢調査局','European Commission JRC':'欧州委員会共同研究センター（JRC）','European Commission Joint Research Centre':'欧州委員会共同研究センター（JRC）','OECD / European Commission':'OECD・欧州委員会','FAO':'国連食糧農業機関（FAO）','Pacific Community (SPC)':'太平洋共同体（SPC）','The Nature Conservancy':'ネイチャー・コンサーバンシー（TNC）','USDA-ARS':'米国農務省農業研究局','USDA Forest Service':'米国森林局（USFS）','University of Maryland / Hansen ほか':'メリーランド大学・Hansen ほか','Geospatial Information Authority of Japan (GSI)':'国土地理院','JAXA Earth Observation Research Center':'JAXA 地球観測研究センター','Copernicus Land Monitoring Service':'Copernicus 陸域監視サービス','Google Research':'Google 研究チーム','Google Earth Engine / Google DeepMind':'Google Earth Engine・Google DeepMind','World Resources Institute / Google DeepMind':'世界資源研究所・Google DeepMind','Malaria Atlas Project':'Malaria Atlas Project（研究チーム）','NASA LP DAAC at the USGS EROS Center':'NASA／USGS 陸域データセンター','NASA LP DAAC / USGS':'NASA／USGS 陸域データセンター','NASA / NSIDC DAAC':'NASA／NSIDC 雪氷データセンター','Google Earth Engine':'Google Earth Engine（GEE）','Copernicus Data Space Ecosystem':'Copernicus データスペース','Copernicus Climate Data Store':'Copernicus 気候データストア','Copernicus Marine Service':'Copernicus 海洋サービス','Registry of Open Data on AWS':'AWS 公開データレジストリ','WHO Data':'WHO データポータル','Research repository':'研究データリポジトリ','US Census Bureau International Database':'米国国勢調査局 国際人口統計'};
const nameJa=v=>PN[v]||String(v||'要確認').replace(/\bet al\.?\s*$/,'ほか');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?e(u.href):'#'}catch{return '#'}};
const link=(u,t,c='')=>'<a href="'+url(u)+'" class="'+c+'" target="_blank" rel="noopener noreferrer">'+e(t)+'</a>';
const badge=(t,k='')=>'<span class="badge '+e(k)+'">'+e(t)+'</span>';
const set=(id,s)=>$(id).textContent=s;
const dayOf=t=>{const p=new Intl.DateTimeFormat('en',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t));const d=Object.fromEntries(p.map(x=>[x.type,x.value]));return d.year+'-'+d.month+'-'+d.day};
const stamp=s=>String(s||'—').replace('T',' ').replace('+09:00',' JST');
const uniq=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'ja'));
const category=id=>data.categories.find(c=>c.id===id)?.ja||id;
const record=id=>data.datasets.find(d=>d.id===id);
const events=id=>data.events.filter(v=>v.dataset_id===id).sort((a,b)=>b.date.localeCompare(a.date)||b.observed_at.localeCompare(a.observed_at));
const last=d=>events(d.id)[0];
const clean=s=>String(s??'').normalize('NFKC').toLowerCase();
const JA_FALLBACK='配布先で確認';
const ja=d=>({title:d.ja?.title||d.title,coverage:d.ja?.coverage||d.spatial_coverage||JA_FALLBACK,resolution:d.ja?.resolution||d.resolution||JA_FALLBACK,period:d.ja?.period||d.temporal_coverage||JA_FALLBACK,format:d.ja?.format||d.format||JA_FALLBACK,tags:d.ja?.tags||d.tags||[],caution:d.ja?.caution||'対象期間・空間単位・利用条件を配布元で確認してください。'});
const detailHref=id=>'#dataset/'+encodeURIComponent(id);
const internal=(id,t,c='')=>'<a href="'+detailHref(id)+'" class="'+c+'">'+e(t)+'</a>';
const dateText=x=>x?x.date+' · '+label(x.date_basis):'日付未登録';
const sourceName=s=>s.name_ja||s.name;
function choices(id,items,value){$(id).innerHTML=items.map(([k,t])=>'<option value="'+e(k)+'">'+e(t)+'</option>').join('');$(id).value=value;if($(id).value!==value)$(id).value=items[0][0]}
function ui(){
 set('epoch','公開・報告履歴：'+data.epoch+' ～');set('updated','最終調査：'+stamp(data.updated_at));
 const historical=data.events.filter(x=>x.mode==='retrospective').length,regional=data.datasets.filter(d=>['Japan','Miyagi / Tohoku'].includes(d.region)).length,checked=data.sources.filter(s=>s.status==='checked').length,live=data.runs.filter(r=>r.mode==='live').length;
 const m=[[data.datasets.length,'データセット','既存参考データを含む'],[data.events.length,'公開・報告記録',historical+'件は遡及調査'],[regional,'日本・東北','地域特化データ'],[data.sources.length,'情報源',checked+'件に確認記録'],[live,'日次調査','実際の実行のみ']];
 $('metrics').innerHTML=m.map(([n,t,s])=>'<div class="metric"><strong>'+e(n)+'</strong><span>'+e(t)+'</span><small>'+e(s)+'</small></div>').join('');
}
function getRows(){
 const terms=clean(S.q).split(/\s+/).filter(Boolean);
 return data.datasets.filter(d=>(catId==='all'||d.category===catId)&&(S.region==='all'||(S.region==='jp-focus'?['Japan','Miyagi / Tohoku'].includes(d.region):d.region===S.region))&&(S.publisher==='all'||d.publisher===S.publisher)&&(S.access==='all'||d.access_status===S.access)&&(S.reference||d.status!=='reference')&&terms.every(t=>clean([d.title,d.publisher,nameJa(d.publisher),d.provider,d.region,regionName(d.region),d.spatial_coverage,d.resolution,d.temporal_coverage,d.format,d.identifier,d.summary_ja,d.use_ja,category(d.category),...d.tags,...Object.values(ja(d))].join(' ')).includes(t))).sort((a,b)=>S.sort==='az'?ja(a).title.localeCompare(ja(b).title,'ja'):S.sort==='discovery'?b.first_seen_at.localeCompare(a.first_seen_at)||ja(a).title.localeCompare(ja(b).title,'ja'):(last(b)?.date||'').localeCompare(last(a)?.date||'')||b.first_seen_at.localeCompare(a.first_seen_at)||ja(a).title.localeCompare(ja(b).title,'ja'));
}
function fact(k,v){return '<div><small>'+e(k)+'</small><b>'+e(v||JA_FALLBACK)+'</b></div>'}
function dataCard(d){
 const a=last(d),z=ja(d);return '<article class="data-card" data-category="'+e(d.category)+'"><div class="card-top">'+badge(category(d.category),'topic')+' '+badge(label(d.access_status),d.access_status)+'</div><div class="card-date">'+e(dateText(a))+'</div><h3>'+internal(d.id,z.title,'dataset-title')+'</h3><p class="publisher">'+e(nameJa(d.publisher))+'</p><p class="summary">'+e(d.summary_ja)+'</p><div class="facts">'+fact('対象地域',z.coverage)+fact('空間単位',z.resolution)+fact('対象期間',z.period)+'</div><div class="research-use"><small>研究に使うなら</small><p>'+e(d.use_ja)+'</p></div><div class="tags">'+z.tags.slice(0,3).map(t=>'<button class="tag" data-tag="'+e(t)+'">'+e(t)+'</button>').join('')+'</div><div class="card-actions">'+internal(d.id,'詳細・使い方','primary')+link(d.access_url,'配布元 ↗','outline')+'</div></article>'
}
function catalog(){
 $('search').value=S.q;$('reference').checked=S.reference;
 $('categories').innerHTML=[{id:'all',ja:'全カテゴリー'},...data.categories].map(c=>'<button class="category '+(catId===c.id?'active':'')+'" data-cat="'+e(c.id)+'" aria-pressed="'+(catId===c.id)+'">'+e(c.ja)+' <b>'+data.datasets.filter(x=>c.id==='all'||x.category===c.id).length+'</b></button>').join('');
 $('categories').querySelectorAll('button').forEach(b=>b.onclick=()=>{catId=b.dataset.cat;page=1;catalog()});
 choices('region',[['all','すべて'],['jp-focus','日本・宮城／東北（まとめて）'],...uniq(data.datasets.map(d=>d.region)).map(v=>[v,regionName(v)])],S.region);
 choices('publisher',[['all','すべて'],...uniq(data.datasets.map(d=>d.publisher)).map(v=>[v,nameJa(v)])],S.publisher);
 choices('access',[['all','すべて'],...uniq(data.datasets.map(d=>d.access_status)).map(v=>[v,label(v)])],S.access);
 choices('sort',[['recent','公開・報告日が新しい順'],['discovery','発見日が新しい順'],['az','データ名称順']],S.sort);
 const rows=getRows(),per=12,pages=Math.max(1,Math.ceil(rows.length/per));page=Math.max(1,Math.min(page,pages));set('result-count',rows.length+'件のデータセット · '+page+' / '+pages+'ページ');
 $('cards').innerHTML=rows.slice((page-1)*per,page*per).map(dataCard).join('')||'<div class="empty"><b>条件に一致するデータがありません。</b><p>別のキーワードや条件で試してください。</p></div>';
 $('cards').querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>{S.q=b.dataset.tag;page=1;catalog()});
 $('pages').innerHTML=pages>1?'<button class="outline" data-page="'+(page-1)+'" '+(page===1?'disabled':'')+'>前へ</button>'+Array.from({length:pages},(_,i)=>i+1).filter(i=>i===1||i===pages||Math.abs(page-i)<=2).map(i=>'<button class="outline '+(i===page?'active':'')+'" data-page="'+i+'" '+(i===page?'aria-current="page"':'')+'>'+i+'</button>').join('')+'<button class="outline" data-page="'+(page+1)+'" '+(page===pages?'disabled':'')+'>次へ</button>':'';
 $('pages').querySelectorAll('button:not([disabled])').forEach(b=>b.onclick=()=>{page=+b.dataset.page;catalog();$('catalog').scrollIntoView({block:'start'})});
}
function eventCard(x,inside=false){
 const d=record(x.dataset_id),name=d?ja(d).title:x.dataset_id;
 const originalHasJa=/[\u3040-\u30ff\u3400-\u9fff]/.test(x.title||'');
 const displayTitle=originalHasJa?x.title:(inside?label(x.type):name);
 return '<article class="event"><div class="event-top">'+badge(label(x.type),x.type)+' '+badge(label(x.evidence_kind||'unspecified'),'source-badge')+'<span class="card-date">'+e(x.date)+' · '+e(label(x.date_basis))+'</span></div><h3>'+(d&&!inside?internal(d.id,displayTitle):e(displayTitle))+'</h3>'+(d&&!inside&&displayTitle!==name?'<p class="muted">'+e(name)+'</p>':'')+'<p>'+e(x.summary_ja)+'</p><small>AI発見日：'+e(dayOf(x.observed_at))+'（'+label(x.mode)+'）</small><div class="event-links">'+link(x.evidence_url,'一次根拠 ↗')+(d&&!inside?link(d.access_url,'データ入口 ↗'):'')+(x.context_links||[]).map(v=>link(v.url,label(v.kind)+'：'+v.label+' ↗')).join('')+'</div></article>'
}
function displayDetail(id){
 const d=record(id);
 if(!d){$('detail-content').innerHTML='<div class="empty"><h2>データが見つかりません</h2><a href="#catalog">データ一覧へ戻る</a></div>';return}
 const z=ja(d),a=last(d),ss=data.sources.find(s=>s.id===d.source_id),rs=events(d.id);
 const facts=[['対象地域',z.coverage],['空間単位・解像度',z.resolution],['対象期間',z.period],['データ形式',z.format],['公開主体',nameJa(d.publisher)],['提供・配布先',nameJa(d.provider)],['利用条件',label(d.access_status)],['ライセンス',d.license],['識別子',d.identifier||'未確認'],['初回発見日時',stamp(d.first_seen_at)],['最終メタデータ確認',stamp(d.last_verified_at)],['登録状況',label(d.status)]];
 const related=data.datasets.filter(x=>x.id!==d.id&&x.category===d.category).map(x=>({d:x,score:ja(x).tags.filter(t=>z.tags.includes(t)).length+(x.region===d.region?1:0)})).sort((x,y)=>y.score-x.score||((last(y.d)?.date||'').localeCompare(last(x.d)?.date||''))).slice(0,3);
 $('detail-content').innerHTML='<div class="detail-topline"><a href="'+(returnHash==='#timeline'?'#timeline':'#catalog')+'" class="back-link">← '+(returnHash==='#timeline'?'公開・更新履歴へ戻る':'データ一覧へ戻る')+'</a><button id="copy-link" class="outline">個別ページのURLをコピー</button></div><div class="detail-head" data-category="'+e(d.category)+'"><div>'+badge(category(d.category),'topic')+' '+badge(label(d.access_status),d.access_status)+'</div><h1>'+e(z.title)+'</h1><p class="muted">'+e(nameJa(d.publisher))+' · '+e(dateText(a))+'</p><p class="detail-summary">'+e(d.summary_ja)+'</p><div class="access-panel"><div><b>データへの入口</b><p>配布元のページで対象範囲・取得方法・利用条件を確認できます。</p></div>'+link(d.access_url,'公式データ入口を開く ↗','primary')+'</div></div><div class="detail-columns"><div class="detail-main"><div class="detail-box"><h2>研究にどう使えそうか</h2><p>'+e(d.use_ja)+'</p><h3>解釈・利用上の注記</h3><p>'+e(z.caution)+'</p></div><div class="detail-box"><h2>公開・更新・研究報告の履歴</h2><p class="muted">掲載日とAIによる発見日は区別しています。</p>'+ (rs.length?rs.map(x=>eventCard(x,true)).join(''):'<p>この監視期間内の公開日記録はまだありません。</p>')+'</div></div><aside class="detail-sidebar"><div class="detail-box"><h2>データ仕様</h2><dl class="detail-facts">'+facts.map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(v||JA_FALLBACK)+'</dd></div>').join('')+'</dl><details class="original-title"><summary>原題・原表記</summary><p>原題：'+e(d.title)+'</p><p>公開主体：'+e(d.publisher)+'</p><p>配布先：'+e(d.provider)+'</p></details>'+(ss?'<div class="source-link">'+link(ss.url,'監視情報源：'+sourceName(ss)+' ↗')+'</div>':'')+'<div class="tags">'+z.tags.map(t=>'<button class="tag" data-search-tag="'+e(t)+'">'+e(t)+'</button>').join('')+'</div></div></aside></div>'+(related.length?'<div class="detail-box"><h2>同じテーマのデータ</h2><div class="related">'+related.map(x=>'<div>'+internal(x.d.id,ja(x.d).title)+'<small>'+e(ja(x.d).coverage)+' · '+e(ja(x.d).resolution)+'</small></div>').join('')+'</div></div>':'')+'<p class="detail-foot">この目録は公開情報に基づく案内です。データの内容や取得可能性・科学的適合性を保証するものではありません。元データは保存していません。</p><input id="fallback-url" class="copy-fallback" readonly hidden aria-label="個別ページURL">';
 $('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);set('copy-link','コピーしました')}catch{const f=$('fallback-url');f.hidden=false;f.value=location.href;f.focus();f.select();set('copy-link','URLを選択しました')}};
 $('detail-content').querySelectorAll('[data-search-tag]').forEach(b=>b.onclick=()=>{S.q=b.dataset.searchTag;catId='all';S.region=S.publisher=S.access='all';page=1;returnScroll=0;location.hash='catalog'});
}
function daysBetween(a,b){let d=new Date(a+'T00:00:00Z');const end=new Date(b+'T00:00:00Z'),out=[];while(d<=end&&out.length<20000){out.push(d.toISOString().slice(0,10));d.setUTCDate(d.getUTCDate()+1)}return out}
function dates(){return daysBetween(data.epoch,[data.backfill_end,...data.runs.map(r=>r.day),...data.events.map(x=>x.date)].sort().at(-1))}
function chart(days){
 const months=uniq(days.map(x=>x.slice(0,7))),counts=months.map(m=>data.events.filter(x=>x.date.startsWith(m)).length);let c=0;const cum=counts.map(n=>c+=n),max=Math.max(1,c),W=960,H=210,L=40,R=25,T=18,B=35,pw=W-L-R,ph=H-T-B,step=pw/months.length,x=i=>L+(i+.5)*step,y=n=>T+ph-n/max*ph;
 const ticks=[0,Math.floor(max/2),max].map(v=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#deebe0"/><text x="'+(L-7)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="12" fill="#58756b">'+v+'</text>').join('');
 const bars=counts.map((n,i)=>'<rect x="'+(x(i)-Math.min(24,step*.32))+'" y="'+y(n)+'" width="'+Math.min(48,step*.64)+'" height="'+n/max*ph+'" fill="#a3c9ad" rx="3"><title>'+months[i]+': '+n+'件</title></rect><text x="'+x(i)+'" y="'+(y(n)-4)+'" font-size="11" text-anchor="middle" fill="#496b57">'+n+'</text>').join('');
 const axis=months.map((m,i)=>'<text x="'+x(i)+'" y="'+(H-10)+'" text-anchor="middle" font-size="12" fill="#58756b">'+m.slice(5)+'月</text>').join('');
 $('chart').innerHTML='<div class="chart"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+e(months.map((m,i)=>m+' '+counts[i]+'件').join('、'))+'">'+ticks+bars+'<polyline fill="none" stroke="#27775d" stroke-width="3" points="'+cum.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+axis+'</svg><small>緑線：累積件数 ／ 棒：月別記録数（公開・論文掲載・発表日基準）</small></div><div class="month-jumps">'+months.map((m,i)=>'<button class="category '+(S.month===m?'active':'')+'" data-month="'+m+'">'+m.slice(5)+'月 <b>'+counts[i]+'</b></button>').join('')+'</div>';
 $('chart').querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>{S.month=b.dataset.month;timeline()});
}
function timeline(){
 const ds=dates();choices('month',[['all','全期間'],...uniq(ds.map(d=>d.slice(0,7))).reverse().map(v=>[v,v.replace('-','年')+'月'])],S.month);choices('kind',[['all','すべて'],...uniq(data.events.map(x=>x.type)).map(v=>[v,label(v)])],S.kind);
 choices('evidence-kind',[['all','すべて'],...uniq(data.events.map(x=>x.evidence_kind||'unspecified')).map(v=>[v,label(v)]),['news_context',label('news_context')]],S.evidenceKind);
 set('timeline-note','2026年1月1日からの履歴。過去期間は後から一次資料を調べた遡及調査であり、当時のAI日次実行ログではありません。論文掲載日・発表日と元データ公開日は同一とは限りません。登録なし＝公開なし、ではありません。');chart(ds);
 const matches=x=>(S.kind==='all'||x.type===S.kind)&&(S.evidenceKind==='all'||(S.evidenceKind==='news_context'?(x.context_links||[]).some(v=>v.kind==='news'):(x.evidence_kind||'unspecified')===S.evidenceKind));
 const shown=ds.slice().reverse().filter(d=>S.month==='all'||d.startsWith(S.month));const count=data.events.filter(x=>shown.includes(x.date)&&matches(x)).length;
 $('days').innerHTML='<p class="result-line">'+count+'件の公開・報告記録</p>'+shown.map(d=>{const vals=data.events.filter(x=>x.date===d&&matches(x));if(!vals.length&&!S.empty)return '';return '<div class="day"><div class="day-date">'+d+'<small>'+vals.length+'件</small></div><div>'+(vals.length?vals.map(x=>eventCard(x)).join(''):'<p class="empty-day">登録記録なし（公開なしを意味しない）</p>')+'</div></div>'}).join('')+(count===0&&!S.empty?'<div class="empty">該当する記録がありません。</div>':'');
}
function activity(){
 const runs=data.runs.slice().sort((a,b)=>b.observed_at.localeCompare(a.observed_at)),actual=new Set(runs.filter(r=>r.mode==='live').map(r=>r.day)),start=new Date(data.backfill_end+'T00:00:00Z');start.setUTCDate(start.getUTCDate()+1);
 const gap=daysBetween(start.toISOString().slice(0,10),dayOf(new Date())).filter(d=>!actual.has(d));
 set('activity-note','遡及調査と実際の日次調査を区別。0件・部分失敗も記録し、実行ログがない日を成功扱いしません。');
 $('runs').innerHTML=runs.map(r=>'<article class="run"><div class="run-head"><h3>'+e(r.day)+' · '+e(label(r.mode))+'</h3>'+badge(label(r.status),r.status)+'</div><p class="muted">'+e(stamp(r.observed_at))+' · 対象 '+e(r.window_start)+' ～ '+e(r.window_end)+'</p><div class="run-stats"><div><strong>'+r.new_datasets+'</strong><small>新規データセット</small></div><div><strong>'+r.new_events+'</strong><small>新規公開・報告記録</small></div><div><strong>'+r.sources_checked.length+'</strong><small>確認情報源</small></div></div><p>'+e(r.note_ja)+'</p><details><summary>確認した情報源</summary><p class="muted">'+e(r.sources_checked.map(id=>{const s=data.sources.find(s=>s.id===id);return s?sourceName(s):id}).join(' · '))+'</p></details></article>').join('')+(gap.length?'<div class="notice">日次実行ログなし：'+e(gap.slice(-30).join(', '))+(gap.length>30?' …':'')+'</div>':'');
}
function sourceReg(){
 choices('source-status',[['all','すべて'],['checked','確認記録あり'],['planned','監視候補']],S.sourceStatus);
 const rows=data.sources.filter(s=>(S.sourceStatus==='all'||s.status===S.sourceStatus)&&clean([s.name,sourceName(s),s.kind,s.scope,...s.topics.map(category)].join(' ')).includes(clean(S.sourceQ)));
 $('source-cards').innerHTML=rows.map(s=>'<article class="source-card"><div>'+badge(label(s.status),s.status)+'</div><h3>'+e(sourceName(s))+'</h3><p>'+e(regionName(s.scope))+'</p><div class="tags">'+s.topics.map(c=>'<span class="tag">'+e(category(c))+'</span>').join('')+'</div><small>最終確認：'+e(s.last_checked_at?stamp(s.last_checked_at):'未確認')+'</small><div style="margin-top:10px">'+link(s.url,'情報源へ ↗')+'</div></article>').join('')||'<div class="empty">該当なし</div>';
}
function about(){
 const b=[['目的','地球観測・環境曝露、社会・地域背景、公開されている集計健康・人口統計の入口を案内する目録です。元データの取得・保管は行いません。'],['根拠と日時','データ公開日、論文掲載日、発表日、カタログ追加日、AI発見日を区別。2026年1月まで遡った調査は架空の日次ログではありません。'],['AIの役割','論文・プレスリリース・ニュース・公式カタログを横断検索し、発信元・アクセス先を確認。分類、重複判定、日本語の注釈、実際のAI調査ログをGitHubに記録。'],['利用条件と解釈','メタデータが公開されていても、登録や利用条件がある場合があります。解析時は集計単位・時空間解像度・版や利用規約を確認してください。個票・非公開データは扱いません。']];
 $('about-content').innerHTML='<span class="kicker">目的と方法</span><h2>地球データウォッチについて</h2><div class="about-grid">'+b.map(([h,p])=>'<article class="about-box"><h3>'+e(h)+'</h3><p>'+e(p)+'</p></article>').join('')+'</div>';
}
const tabs=['catalog','timeline','activity','sources','about','dataset-detail'];
function route(h){
 let t=String(h||'').replace(/^#/,'');if(t.startsWith('dataset/')){let id;try{id=decodeURIComponent(t.slice(8))}catch{id=''}return {tab:'dataset-detail',id}}
 return {tab:tabs.slice(0,5).includes(t)?t:'catalog',id:null}
}
function showRoute(scroll=true){
 const next=route(location.hash);
 const previous=active;
 if(next.tab==='dataset-detail'&&active!=='dataset-detail'){returnHash=active==='timeline'?'#timeline':'#catalog';returnScroll=window.scrollY}
 active=next.tab;detailId=next.id;
 for(const t of tabs)$(t).hidden=t!==active;
 $('overview').hidden=active==='dataset-detail';
 document.querySelectorAll('[data-tab]').forEach(b=>{const a=b.dataset.tab===active||(active==='dataset-detail'&&b.dataset.tab==='catalog');b.classList.toggle('active',a);if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(active==='dataset-detail'){displayDetail(detailId);document.title=(record(detailId)?ja(record(detailId)).title:'データ詳細')+' | 地球データウォッチ'}
 else {({catalog,timeline,activity,sources:sourceReg,about}[active])();document.title='地球データウォッチ | 地理と健康をつなぐ研究データカタログ'}
 if(scroll)window.scrollTo({top:previous==='dataset-detail'&&'#'+active===returnHash?returnScroll:0,behavior:'instant'});
}
function file(n,m,c){const u=URL.createObjectURL(new Blob([c],{type:m})),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000)}
function csv(rows,keys){const v=x=>{let s=Array.isArray(x)?x.join('; '):String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return '\uFEFF'+[keys.map(v).join(','),...rows.map(d=>keys.map(k=>v(d[k])).join(','))].join('\r\n')+'\r\n'}
function bind(){
 $('search').oninput=x=>{S.q=x.target.value;page=1;catalog()};for(const k of ['region','publisher','access','sort'])$(k).onchange=x=>{S[k]=x.target.value;page=1;catalog()};$('reference').onchange=x=>{S.reference=x.target.checked;page=1;catalog()};
 $('reset').onclick=()=>{S.q='';S.region=S.publisher=S.access='all';S.reference=true;S.sort='recent';catId='all';page=1;catalog()};
 $('month').onchange=x=>{S.month=x.target.value;timeline()};$('kind').onchange=x=>{S.kind=x.target.value;timeline()};$('evidence-kind').onchange=x=>{S.evidenceKind=x.target.value;timeline()};$('empty-days').onchange=x=>{S.empty=x.target.checked;timeline()};
 $('source-search').oninput=x=>{S.sourceQ=x.target.value;sourceReg()};$('source-status').onchange=x=>{S.sourceStatus=x.target.value;sourceReg()};
 $('csv').onclick=()=>file('geodata-watch-datasets.csv','text/csv;charset=utf-8',csv(getRows().map(d=>({...d,title_ja:ja(d).title,coverage_ja:ja(d).coverage,resolution_ja:ja(d).resolution,period_ja:ja(d).period,format_ja:ja(d).format,tags_ja:ja(d).tags,caution_ja:ja(d).caution,latest_event_date:last(d)?.date||'',latest_event_type:last(d)?.type||'',evidence_url:last(d)?.evidence_url||''})),['id','title_ja','title','category','publisher','provider','region','coverage_ja','resolution_ja','period_ja','format_ja','access_status','license','tags_ja','summary_ja','use_ja','caution_ja','access_url','identifier','first_seen_at','last_verified_at','status','latest_event_date','latest_event_type','evidence_url']));
 $('json').onclick=()=>file('geodata-watch-catalog.json','application/json',JSON.stringify(data,null,2)+'\n');
 $('events-csv').onclick=()=>file('geodata-watch-events.csv','text/csv;charset=utf-8',csv(data.events.map(x=>({...x,context_links:(x.context_links||[]).map(v=>v.kind+': '+v.url)})),['id','dataset_id','date','date_basis','type','evidence_kind','title','summary_ja','evidence_url','context_links','observed_at','mode']));
 window.addEventListener('hashchange',()=>showRoute());
}
async function getJSON(p){const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw new Error(p+' HTTP '+r.status);return r.json()}
function merge(seed,idx,shards,annotations={schema_version:1,datasets:{},sources:{}}){
 if(seed.schema_version!==1||idx.schema_version!==1||annotations.schema_version!==1)throw new Error('未対応のデータ形式です');
 const ds=new Map(seed.datasets.map(d=>[d.id,d])),es=new Map(seed.events.map(d=>[d.id,d])),ss=new Map(seed.sources.map(d=>[d.id,d])),rs=new Map(seed.runs.map(d=>[d.id,d]));
 for(const sh of shards){if(sh.schema_version!==1)throw new Error('月別データの形式が不正です');for(const d of sh.datasets){if(ds.has(d.id)&&ds.get(d.id).first_seen_at!==d.first_seen_at)throw new Error('初回発見日が変更されています: '+d.id);ds.set(d.id,d)}for(const x of sh.events){if(es.has(x.id))throw new Error('重複した記録 '+x.id);es.set(x.id,x)}for(const s of sh.sources)ss.set(s.id,s);for(const r of sh.runs){if(rs.has(r.id))throw new Error('重複した調査ログ '+r.id);rs.set(r.id,r);for(const id of r.sources_checked){if(!ss.has(id))throw new Error('不明な情報源 '+id);ss.set(id,{...ss.get(id),status:'checked',last_checked_at:r.observed_at})}}}
 if(ds.size!==idx.datasets.length||es.size!==idx.event_ids.length||rs.size!==idx.run_ids.length||!idx.event_ids.every(id=>es.has(id))||!idx.datasets.every(d=>ds.has(d.id))||!idx.run_ids.every(id=>rs.has(id)))throw new Error('更新インデックスとデータが一致しません。時間をおいて再読み込みしてください。');
 for(const [id,a] of Object.entries(annotations.datasets)){if(ds.has(id)){const d=ds.get(id);ds.set(id,{...d,ja:{...a,...(d.ja||{})}})}}
 for(const [id,name] of Object.entries(annotations.sources)){if(ss.has(id)){const s=ss.get(id);ss.set(id,{...s,name_ja:s.name_ja||name})}}
 return {...seed,updated_at:idx.updated_at,datasets:[...ds.values()],events:[...es.values()],sources:[...ss.values()],runs:[...rs.values()]};
}
async function boot(){try{const [seed,idx,annotations]=await Promise.all([getJSON('data/catalog.json'),getJSON('data/index.json'),getJSON('data/annotations-ja.json')]);if(!Array.isArray(idx.months)||!idx.months.every(m=>/^\d{4}-\d{2}$/.test(m)))throw new Error('月別インデックスが不正です');const shards=await Promise.all(idx.months.map(m=>getJSON('data/months/'+m+'.json')));data=merge(seed,idx,shards,annotations);$('loading').hidden=true;ui();bind();showRoute(false)}catch(err){$('loading').hidden=true;$('error').hidden=false;set('error','カタログ読み込み失敗：'+err.message);console.error(err)}}
boot();
