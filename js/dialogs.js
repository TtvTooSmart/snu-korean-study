// In-page messages instead of alert()/confirm(): they follow the theme, are
// translated with the rest of the interface, and do not block the page.
let toast,timer;
export function notify(message,duration=5000){
 clearTimeout(timer);toast?.remove();
 toast=document.createElement('div');toast.className='app-toast';
 toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
 toast.textContent=message;document.body.append(toast);
 const current=toast;
 timer=setTimeout(()=>current.remove(),duration);
}
// Resolves true only when the learner chooses the confirming action. Escape,
// the backdrop's cancel event and the Cancel button all resolve false.
export function confirmAction(message,confirmLabel='Confirm',{danger=false}={}){
 return new Promise(resolve=>{
  const previous=document.activeElement;
  const dialog=document.createElement('dialog');dialog.className='app-dialog';
  const text=document.createElement('p');text.textContent=message;
  const actions=document.createElement('div');actions.className='actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.className='secondary';cancel.textContent='Cancel';
  const ok=document.createElement('button');ok.type='button';ok.textContent=confirmLabel;if(danger)ok.className='danger';
  actions.append(cancel,ok);dialog.append(text,actions);document.body.append(dialog);
  let result=false;
  cancel.onclick=()=>dialog.close();
  ok.onclick=()=>{result=true;dialog.close();};
  dialog.addEventListener('close',()=>{dialog.remove();if(previous?.isConnected)previous.focus();resolve(result);},{once:true});
  dialog.showModal();cancel.focus();
 });
}
