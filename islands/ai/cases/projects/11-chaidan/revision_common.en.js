function lessonBlock(items){return '<section class="learningGoals"><b>What you will learn</b><ul>'+items.map(t=>'<li>'+t+'</li>').join('')+'</ul></section>'}
function addStartLesson(items){const box=document.querySelector('#intro .sheet'),stat=box.querySelector('.stat');if(stat)stat.insertAdjacentHTML('beforebegin',lessonBlock(items));else box.insertAdjacentHTML('beforeend',lessonBlock(items))}
document.body.insertAdjacentHTML('beforeend','<small id="secretLesson" class="secretLesson hide" aria-label="Hidden easter egg">AI course case</small>');
function revealLessonEgg(){document.getElementById('secretLesson').classList.remove('hide')}
