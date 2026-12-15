// A progressive enhancement; the existing HTML form and server authorization stay authoritative.
export function guardHostedAccountSubmit(form,status,win) {
 if(!form||!status||!win)return;
 let pending=false,timer;
 const action=form.querySelector('button[type="submit"]');
 const kind=form.dataset.accountSubmit;
 form.addEventListener('submit',event=>{
  if(event.defaultPrevented)return;
  if(pending||win.navigator.onLine===false){
   event.preventDefault();
   if(!pending)status.textContent='当前设备未联网。连接恢复后再提交。';
   return;
  }
  pending=true;
  action?.setAttribute('aria-disabled','true');
  status.textContent='正在提交，请稍候。';
  timer=win.setTimeout(()=>{
   status.textContent=kind==='password'
     ?'响应较慢，暂不能确认密码是否已修改。请勿重复提交；页面恢复后先用新密码试一次。'
     :'响应较慢，请稍候，不要重复提交。';
  },8000);
 });
 win.addEventListener('pageshow',event=>{
  if(!event.persisted||!pending)return;
  win.clearTimeout(timer);
  pending=false;
  action?.removeAttribute('aria-disabled');
  form.querySelectorAll('input[type="password"]').forEach(input=>{input.value='';});
  status.textContent=kind==='password'
    ?'上次提交结果未确认。如已修改，请回错题本用新密码登录。'
    :'请确认网络正常后再试。';
 });
}
export const hostedAccountSubmitSource='('+guardHostedAccountSubmit.toString()+')(document.querySelector("form[data-account-submit]"),document.getElementById("account-submit-status"),window);';
