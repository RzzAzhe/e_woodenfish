console.clear();

const sound = new Howl({src: ['./assets/sound.mp3']});
const bgm = new Howl({src: ['./assets/bgm.mp3'], html5:true, loop: true, volume: 0.2});

var ringId = 0;
var bgmId = 0;
let count = 0;
let countFlag = false;
let isImmersionMode = false;
let historyRecords = [];
const MAX_HISTORY = 50;

function loadData() {
    const savedCount = localStorage.getItem('woodenfish_count');
    const savedHistory = localStorage.getItem('woodenfish_history');
    
    if (savedCount !== null) {
        count = parseInt(savedCount);
        $(".count").html(count);
        $(".immersion-score .count").html(count);
    }
    
    if (savedHistory !== null) {
        try {
            historyRecords = JSON.parse(savedHistory);
        } catch (e) {
            historyRecords = [];
        }
    }
}

function saveCount() {
    localStorage.setItem('woodenfish_count', count.toString());
}

function saveHistory() {
    localStorage.setItem('woodenfish_history', JSON.stringify(historyRecords));
}

function addHistoryRecord() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    historyRecords.unshift({
        merit: count,
        time: timeStr,
        timestamp: now.getTime()
    });
    
    if (historyRecords.length > MAX_HISTORY) {
        historyRecords.pop();
    }
    
    saveHistory();
}

function startAnimate() {
    $(".count").css("transform", "scale(1.1)");
    $(".woodenfish").css('transform', 'scale(.99)');
    $(".immersion-score .count").css("transform", "scale(1.1)");
    $(".immersion-woodenfish").css('transform', 'scale(.99)');
}

function initAnimate() {
    $(".count").css("transform", "scale(1)");
    $(".woodenfish").css('transform', 'scale(1)');
    $(".immersion-score .count").css("transform", "scale(1)");
    $(".immersion-woodenfish").css('transform', 'scale(1)');
}

function counter() {
    countFlag = true;
    count++;
    $(".count").html(count);
    $(".immersion-score .count").html(count);
    startAnimate();
    saveCount();
    addHistoryRecord();
    if (ringId != 0) {
        if (sound.playing()) {
            sound.stop(ringId);
        }
        sound.play(ringId);
    } else {
        ringId = sound.play();
    }
}

function toggleImmersionMode() {
    isImmersionMode = !isImmersionMode;
    if (isImmersionMode) {
        $("#immersionMode").addClass("active");
        $("body").addClass("overlay-active");
    } else {
        $("#immersionMode").removeClass("active");
        $("body").removeClass("overlay-active");
    }
}

function exitImmersionMode() {
    if (isImmersionMode) {
        isImmersionMode = false;
        $("#immersionMode").removeClass("active");
        $("body").removeClass("overlay-active");
    }
}

function toggleHistoryPanel() {
    $("#historyPanel").toggleClass("open");
    updateHistoryDisplay();
}

function closeHistoryPanel() {
    $("#historyPanel").removeClass("open");
}

function updateHistoryDisplay() {
    const content = $(".history-content");
    
    if (historyRecords.length === 0) {
        content.html('<div class="history-empty">暂无记录</div>');
        return;
    }
    
    let html = '';
    historyRecords.forEach(record => {
        html += `
            <div class="history-item">
                <div class="time">${record.time}</div>
                <div class="merit">${record.merit} 功德</div>
            </div>
        `;
    });
    
    content.html(html);
}

function resetMerit() {
    if (count > 0) {
        if (confirm('确定要恢复初始功德吗？当前功德将归零。')) {
            count = 0;
            $(".count").html(count);
            $(".immersion-score .count").html(count);
            saveCount();
            addHistoryRecord();
        }
    }
}

$(document).keydown(function (e) {
    if (e.key === "Escape") {
        exitImmersionMode();
        closeHistoryPanel();
        return;
    }
    
    if (e.key == " " && e) {
        e.preventDefault();
        if (!countFlag) {
            counter();
        }
    }
});

$(document).keyup(function (e) {
    if (e.key == " " && e) {
        countFlag = false;
        initAnimate();
    }
});

if (typeof window.orientation !== 'undefined') {
    $(".woodenfish").on('touchstart',function(e) {
        counter();
    })
    
    $(".woodenfish").on('touchmove',function(e) {
        initAnimate();
    });
    
    $(".woodenfish").on('touchend',function(e) {
        initAnimate();
    });

    $(".immersion-woodenfish").on('touchstart',function(e) {
        counter();
    });
    
    $(".immersion-woodenfish").on('touchend',function(e) {
        initAnimate();
    });
}else{
    $(".woodenfish").mouseup(function () {
        initAnimate();
    });
    
    $(".woodenfish").mousedown(function () {
        counter();
    });

    $(".immersion-woodenfish").mouseup(function () {
        initAnimate();
    });
    
    $(".immersion-woodenfish").mousedown(function () {
        counter();
    });
}

$(".logo").click(function (e) {
    if (bgm.playing() && bgm.state().toString() == "loaded") {
        bgm.pause(bgmId);
    } else {
        if (bgmId != 0) {
            bgm.play(bgmId);
        } else {
            bgmId = bgm.play();
        }
    }
    toggleImmersionMode();
});

$("#historyBtn").click(function(e) {
    e.preventDefault();
    toggleHistoryPanel();
});

$("#closeHistory").click(function(e) {
    e.preventDefault();
    closeHistoryPanel();
});

$("#resetBtn").click(function(e) {
    e.preventDefault();
    resetMerit();
});

$(document).ready(function() {
    loadData();
});
