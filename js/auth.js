import {isSupabaseConfigured,supabaseClient,SESSION_KEY} from "./app.js";
const login=document.getElementById("loginForm"),register=document.getElementById("registerForm");
async function submit(form,mode){
 const msg=document.getElementById("authMessage"),fd=new FormData(form),email=String(fd.get("email")||"").trim(),password=String(fd.get("password")||"");
 msg.textContent="";msg.className="form-message";
 try{
  if(isSupabaseConfigured){
   const client=await supabaseClient();
   const result=mode==="login"?await client.auth.signInWithPassword({email,password}):await client.auth.signUp({email,password,options:{data:{full_name:fd.get("name")}}});
   if(result.error)throw result.error;
   msg.textContent=mode==="login"?"Logged in. Opening dashboard…":"Account created. Check your email if confirmation is enabled.";
   msg.classList.add("success");if(mode==="login")setTimeout(()=>location.href="dashboard.html",500);
  }else{
   if(!/^[^@]+@[^@]+\.[^@]+$/.test(email))throw new Error("Enter a valid email address.");
   if(password.length<6)throw new Error("Password must contain at least 6 characters.");
   sessionStorage.setItem(SESSION_KEY,JSON.stringify({email,name:fd.get("name")||""}));
   msg.textContent="Demo session created. Opening dashboard…";msg.classList.add("success");setTimeout(()=>location.href="dashboard.html",400);
  }
 }catch(e){msg.textContent=e.message||"Authentication failed.";msg.classList.add("error");}
}
if(login)login.addEventListener("submit",e=>{e.preventDefault();submit(login,"login");});
if(register)register.addEventListener("submit",e=>{e.preventDefault();submit(register,"register");});
