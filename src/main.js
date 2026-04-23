console.clear();

const sound = new Howl({
    src: ['./assets/sound.mp3'],
    onloaderror: function() {
        console.warn('Sound file failed to load, continuing without sound');
    }
});

const bgm = new Howl({
    src: ['./assets/bgm.mp3'],
    html5: true,
    loop: true,
    volume: 0.2,
    onloaderror: function() {
        console.warn('BGM file failed to load, continuing without BGM');
    }
});

var ringId = 0;
var bgmId = 0;
let count = 0;
let countFlag = false;
let isImmersive = false;
let history = [];
const HISTORY_KEY = 'ewoodenfish_history';
const COUNT_KEY = 'ewoodenfish_count';

function loadData() {
    const savedCount = localStorage.getItem(COUNT_KEY);
    if (savedCount) {
        count = parseInt(savedCount);
        $(".count").html(count);
    }
    
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) {
        history = JSON.parse(savedHistory);
    }
}

function saveCount() {
    localStorage.setItem(COUNT_KEY, count.toString());
}

function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function addToHistory() {
    if (count > 0) {
        const now = new Date();
        const dateStr = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        history.unshift({
            date: dateStr,
            score: count
        });
        
        if (history.length > 20) {
            history = history.slice(0, 20);
        }
        
        saveHistory();
    }
}

function startAnimate() {
    $(".count").css("transform", "scale(1.1)");
    $(".woodenfish").css('transform', 'scale(.99)');
}

function initAnimate() {
    $(".count").css("transform", "scale(1)");
    $(".woodenfish").css('transform', 'scale(1)');
}

function counter() {
    countFlag = true;
    count++;
    $(".count").html(count);
    saveCount();
    startAnimate();
    try {
        if (ringId != 0) {
            if (sound.playing()) {
                sound.stop(ringId);
            }
            sound.play(ringId);
        } else {
            ringId = sound.play();
        }
    } catch (e) {
        console.warn('Sound playback error:', e);
    }
}

function toggleImmersiveMode() {
    isImmersive = !isImmersive;
    if (isImmersive) {
        $("body").addClass("immersive-mode");
    } else {
        $("body").removeClass("immersive-mode");
    }
}

function showHistory() {
    const historyList = $("#historyList");
    historyList.empty();
    
    if (history.length === 0) {
        historyList.html('<div class="empty-history">暂无历史记录</div>');
    } else {
        history.forEach((item, index) => {
            const itemHtml = `
                <div class="history-item">
                    <span class="date">${item.date}</span>
                    <span class="score">${item.score} 功德</span>
                </div>
            `;
            historyList.append(itemHtml);
        });
    }
    
    $("#historyModal").show();
}

function hideHistory() {
    $("#historyModal").hide();
}

function resetCount() {
    if (count > 0) {
        if (confirm(`确定要重置功德吗？当前功德: ${count}\n将保存到历史记录。`)) {
            addToHistory();
            count = 0;
            $(".count").html(count);
            saveCount();
        }
    } else {
        alert("当前功德为0，无需重置");
    }
}

$(document).keydown(function (e) {
    if (e.key == " " && e) {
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
}else{
    $(".woodenfish").mouseup(function () {
        initAnimate();
    });
    
    $(".woodenfish").mousedown(function () {
        counter();
    });
}

$(".logo").click(function (e) {
    e.stopPropagation();
    try {
        if (bgm.playing() && bgm.state().toString() == "loaded") {
            bgm.pause(bgmId);
        } else {
            if (bgmId != 0) {
                bgm.play(bgmId);
            } else {
                bgmId = bgm.play();
            }
        }
    } catch (err) {
        console.warn('BGM control error:', err);
    }
    toggleImmersiveMode();
});

$("#historyBtn").click(function() {
    showHistory();
});

$("#resetBtn").click(function() {
    resetCount();
});

$(".close").click(function() {
    hideHistory();
});

$(window).click(function(event) {
    if ($(event.target).is("#historyModal")) {
        hideHistory();
    }
});

loadData();
