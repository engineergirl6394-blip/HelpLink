import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

import {
getFirestore,
collection,
addDoc,
onSnapshot,
updateDoc,
deleteDoc,
doc
}
from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

import { firebaseConfig }
from "./firebase-config.js";


const app=initializeApp(firebaseConfig);
const db=getFirestore(app);

let requests=[];


window.onload=function(){

onSnapshot(
collection(db,"requests"),
(snapshot)=>{

requests=[];

snapshot.forEach((d)=>{
requests.push({
firebaseId:d.id,
...d.data()
});
});

renderRequests(requests);

}
);

};


document
.getElementById("requestForm")
.addEventListener("submit", async function(e){

 e.preventDefault();

 let priority=
document.getElementById("priority").value;

 let need=
document.getElementById("need").value;

 if(need==="Medicine"){
 priority="Urgent";
 }


 let urgencyScore=50;

 if(priority==="Urgent")
 urgencyScore+=30;

 if(need==="Medicine")
 urgencyScore+=20;


 let request={

 id:Date.now(),

 name:
document.getElementById("name").value,

 location:
document.getElementById("location").value,

 disaster:
document.getElementById("disaster").value,

 need:need,

 priority:priority,

 description:
document.getElementById("description").value,

 status:"Pending",

 urgencyScore:urgencyScore,

 time:Date.now()

 };


 let userLocation = document.getElementById("location").value;

await addDoc(
 collection(db,"requests"),
 request
);

document.getElementById("mapFrame").src =
"https://maps.google.com/maps?q="
+ encodeURIComponent(userLocation)
+ "&t=&z=11&ie=UTF8&iwloc=&output=embed";

this.reset();

});


function timeAgo(timestamp){

let seconds=
Math.floor(
(Date.now()-timestamp)/1000
);

let interval=
Math.floor(seconds/3600);

if(interval>1)
return interval+" hours ago";

interval=
Math.floor(seconds/60);

if(interval>1)
return interval+" minutes ago";

return "Just now";

}


function renderRequests(data){


data.sort((a,b)=>{

if(a.priority==="Urgent" && b.priority!=="Urgent")
return -1;

if(a.priority!=="Urgent" && b.priority==="Urgent")
return 1;

return b.time-a.time;

});


let requestList=
document.getElementById("requestList");

let urgentList=
document.getElementById("urgentList");

requestList.innerHTML="";
urgentList.innerHTML="";


data.forEach(req=>{

let li=document.createElement("li");

let buttons="";

if(req.status==="Pending"){
buttons=`
<button onclick="updateStatus(${req.id},'Accepted')">
Accept
</button>`;
}

else if(req.status==="Accepted"){
buttons=`
<button onclick="updateStatus(${req.id},'Completed')">
Complete
</button>`;
}

else{
buttons=`
<span style='color:green;font-weight:bold'>
✔ Completed
</span>`;
}


li.innerHTML=`

<b>${req.name}</b>
needs
<b>${req.need}</b>
at
<b>${req.location}</b>

<br>
Disaster:
<b>${req.disaster}</b>

<br>

<i>${req.description||""}</i>

<br>
Status:
<b>${req.status}</b>

<br>
AI Urgency Score:
${req.urgencyScore}%

<br>
<span class='small'>
${timeAgo(req.time)}
</span>

<br><br>

${buttons}

<button onclick="deleteRequest(${req.id})">
Delete
</button>
`;


if(req.priority==="Urgent"){
li.classList.add("urgent");
urgentList.appendChild(li);
}
else{
requestList.appendChild(li);
}


});

updateCount();

}


window.updateStatus=
async function(id,newStatus){

let item=requests.find(
r=>r.id===id
);

if(!item) return;

await updateDoc(
doc(db,"requests",item.firebaseId),
{
status:newStatus
}
);

}


window.deleteRequest=
async function(id){

let item=requests.find(
r=>r.id===id
);

if(!item) return;

await deleteDoc(
doc(db,"requests",item.firebaseId)
);

}


function updateCount(){

document.getElementById(
"count"
).innerText=requests.length;


let pending=
requests.filter(
r=>r.status==="Pending"
).length;

let completed=
requests.filter(
r=>r.status==="Completed"
).length;

let urgent=
requests.filter(
r=>r.priority==="Urgent"
).length;


document.getElementById(
"pending"
).innerText=pending;


document.getElementById(
"completed"
).innerText=completed;


document.getElementById(
"urgentCount"
).innerText=urgent;


let oldUrgent=
requests.filter(
r=>
r.priority==="Urgent"
&&
r.status==="Pending"
&&
(Date.now()-r.time)>1800000
).length;


if(oldUrgent>0){
document.getElementById(
"zoneAlert"
).innerText=
"Escalated to Relief Team";
}


if(urgent>=3){
document.getElementById(
"zoneAlert"
).innerText=
"⚠ High Demand Zone Detected";
}


if(requests.length>5){
document.getElementById(
"zoneAlert"
).innerText +=
" | Resource shortage possible";
}


let food=
requests.filter(
r=>r.need==="Food"
).length;

let medical=
requests.filter(
r=>r.need==="Medicine"
).length;

let shelter=
requests.filter(
r=>r.need==="Shelter"
).length;


document.getElementById(
"foodCount"
).innerText=food;

document.getElementById(
"medicalCount"
).innerText=medical;

document.getElementById(
"shelterCount"
).innerText=shelter;

}


window.findNearby=function(){

let demoVolunteers=[
"Rahul (1.2 km)",
"Aisha (2 km)",
"Ravi (2.8 km)"
];

document.getElementById(
"nearbyResult"
).innerText=
demoVolunteers.join(", ");

}