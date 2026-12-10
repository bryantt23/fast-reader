const textInput = document.querySelector("#text-input"),
    readerButton = document.querySelector("#reader-btn"),
    currentWord = document.querySelector("#current-word"),
    speedInput = document.querySelector("#speed"),
    remainingInfo = document.querySelector("#remaining-info")

// Converts reading speed from words per minute (WPM) to delay per word in milliseconds.
// Input:  wpm (number) → words read per minute (e.g., 300)
// Output: delay (number) → milliseconds between each word display (e.g., 200 ms)
const wpmToDelay = (wpm) => 60000 / wpm;

const COLORS = [
    "#FD971F", // Orange
    "#F92672", // Hot pink
    "#A6E22E", // Lime green
    "#66D9EF", // Cyan
    "#AE81FF", // Purple
    "#E6DB74", // Yellow
];

let i = 0,
    isRunning = false,
    interval = null,
    textArray,
    wpm = localStorage.getItem('wpm') || 500,
    intervalTime = wpmToDelay(wpm),
    colorIndex = -1,
    colorTimeout = null

const getHTML = (text) => {
    const middle = Math.floor((text.length - 1) / 2)
    const leftText = text.substring(0, middle), middleText = text.substring(middle, middle + 1), rightText = text.substring(middle + 1)
    return `<span class="plain">${leftText}</span><span class="highlighted">${middleText}</span><span class="plain">${rightText}</span>`
}

const displayText = async () => {
    currentWord.innerHTML = getHTML(textArray[i++])
    if (i === textArray.length) {
        stopReading()
        isRunning = false
        i = 0;
        readerButton.innerHTML = "Start"
        showRemainingReadingInfo(textArray.length, 0, wpm, true)
        textInput.style.visibility = "visible"
    }
}

const cycleColors = () => {
    changeColor()
    colorTimeout = setTimeout(
        cycleColors
        , (Math.floor(Math.random() * 10) + 1) * 1000)
}

const startReading = () => {
    interval = setInterval(displayText, intervalTime)
    cycleColors()
}

const stopReading = () => {
    clearInterval(interval)
    clearTimeout(colorTimeout)
}

// Returns remaining words + estimated reading time
const getRemainingReadingInfo = (totalWords, currentIndex, wpm, finishedReading) => {
    const wordsRemaining = totalWords - currentIndex
    const totalSeconds = Math.ceil((wordsRemaining / wpm) * 60)

    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor(totalSeconds / 60) % 60
    const seconds = totalSeconds % 60

    return `${wordsRemaining} words and ${hours} hour(s) and ${minutes} minute(s) and ${seconds} second(s) ${finishedReading ? "read" : "remaining"}`
}

const showRemainingReadingInfo = (totalWords, currentIndex, wpm, finishedReading) => {
    const remainingInfoText = getRemainingReadingInfo(totalWords, currentIndex, wpm, finishedReading)
    remainingInfo.textContent = remainingInfoText
}

const changeColor = () => {
    let randomIndex
    do {
        randomIndex = Math.floor(Math.random() * COLORS.length)
    } while (randomIndex === colorIndex)

    colorIndex = randomIndex
    currentWord.style.color = COLORS[colorIndex]
}

function enterFullScreen() {
    if (!document.fullscreenElement) {
        // Request fullscreen for the entire page
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen()
        }
        else if (document.documentElement.webkitRequestFullscreen) { /* Safari */
            document.documentElement.webkitRequestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) { /* IE11 */
            document.documentElement.msRequestFullscreen();
        }
    }
}

const runHandler = () => {
    enterFullScreen()

    if (isRunning) {
        isRunning = false
        readerButton.innerHTML = "Start"
        stopReading()
        showRemainingReadingInfo(textArray.length, i, wpm, false)
        textInput.style.visibility = "visible"
        document.body.style.cursor = "default"
    }
    else if (textArray) {
        isRunning = true
        startReading()

        readerButton.innerHTML = "Pause"
        remainingInfo.textContent = ""
        textInput.style.visibility = "hidden"
        document.body.style.cursor = "none"
    }
}

textInput.addEventListener("input", e => {
    i = 0;
    isRunning = false;
    readerButton.innerHTML = "Start"
    stopReading()
    const text = textInput.value.trim()
    const PAUSE_PUNCTUATION = ".,?!;:"
    const textArrayTemp = text.split(/\s+/)
    textArray = []
    for (const word of textArrayTemp) {
        textArray.push(word)
        if (PAUSE_PUNCTUATION.indexOf(word[word.length - 1]) > -1) {
            textArray.push(word)
        }
    }
    showRemainingReadingInfo(textArray.length, i, wpm, false)
})

speedInput.addEventListener("input", e => {
    const wpmInput = Number(e.target.value)
    intervalTime = wpmToDelay(wpmInput)
    localStorage.setItem('wpm', wpmInput)
    wpm = wpmInput
    showRemainingReadingInfo(textArray.length, i, wpm, false)
})

document.addEventListener('keyup', e => {
    if (e.code === 'Space') {
        runHandler()
    }
    if (e.code === 'ArrowLeft') {
        i = Math.max(0, i - 10)
    }
})

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") {
        return
    }

    textInput.focus()
    textInput.select()
})

window.onload = () => {
    speedInput.value = wpm
}

readerButton.addEventListener("click", runHandler)

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("./service-worker.js")
            .then(() => {
                console.log("Service worker registered");
            })
            .catch(error => {
                console.error("Service worker registration failed:", error);
            });
    });
}