const swatches = document.querySelectorAll('.swatch');
const body = document.body;
const umbrella = document.getElementById('umbrella');
const umbrellaStage = document.getElementById('umbrellaStage');

const upload = document.getElementById('upload');
const uploadBtn = document.getElementById('uploadBtn');
const logo = document.getElementById('logo');
const sizeRange = document.getElementById('sizeRange');
const opacityRange = document.getElementById('opacityRange');
const resetBtn = document.getElementById('reset');
const fileNameEl = document.getElementById('fileName');
const uploadErrorEl = document.getElementById('uploadError');

const umbrellaImages = {
  blue: 'assets/Blue umbrella.png',
  pink: 'assets/Pink umbrella.png',
  yellow: 'assets/Yellow umbrella.png'
};

function setTheme(color) {
  body.classList.remove('theme-blue','theme-pink','theme-yellow');
  body.classList.add('theme-' + color);

  umbrella.src = umbrellaImages[color] || umbrellaImages.blue;

  swatches.forEach(s => {
    s.classList.toggle('active', s.dataset.color === color);
  });
}

setTheme('blue');

swatches.forEach(s =>
  s.addEventListener('click', () => setTheme(s.dataset.color))
);

function handleFile(file) {
  uploadErrorEl.textContent = '';

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    uploadErrorEl.textContent = 'Please upload a PNG or JPG image.';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    uploadErrorEl.textContent = 'File too large. Max size is 5MB.';
    return;
  }

  const reader = new FileReader();
  reader.onload = function (ev) {
    logo.src = ev.target.result;
    logo.style.display = 'block';

    // Reset transforms
    logo.style.width = sizeRange.value + 'px';
    logo.style.opacity = opacityRange.value / 100;
    logo.style.left = '50%';
    logo.style.bottom = '80px';
    logo.style.transform = 'translateX(-50%)';

    fileNameEl.textContent = file.name;
  };
  reader.readAsDataURL(file);
}

uploadBtn.addEventListener('click', () => upload.click());

upload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  handleFile(file);
});

sizeRange.addEventListener('input', () => {
  if (logo.style.display === 'none') return;
  logo.style.width = sizeRange.value + 'px';
});

opacityRange.addEventListener('input', () => {
  if (logo.style.display === 'none') return;
  logo.style.opacity = opacityRange.value / 100;
});

resetBtn.addEventListener('click', () => {
  logo.style.display = 'none';
  upload.value = '';
  sizeRange.value = 120;
  opacityRange.value = 100;
  fileNameEl.textContent = 'No logo selected';
  uploadErrorEl.textContent = '';
  setTheme('blue');
});

let dragging = false;
let offset = { x: 0, y: 0 };

logo.addEventListener('mousedown', (e) => {
  dragging = true;
  logo.classList.add('dragging');
  const rect = logo.getBoundingClientRect();
  offset.x = e.clientX - rect.left;
  offset.y = e.clientY - rect.top;
  e.preventDefault();
});

document.addEventListener('mousemove', (e) => {
  if (!dragging) return;

  const stageRect = umbrellaStage.getBoundingClientRect();
  let x = e.clientX - stageRect.left - offset.x;
  let y = e.clientY - stageRect.top - offset.y;

  x = Math.max(0, Math.min(x, stageRect.width - logo.offsetWidth));
  y = Math.max(0, Math.min(y, stageRect.height - logo.offsetHeight));

  const leftPerc = (x + logo.offsetWidth / 2) / stageRect.width * 100;
  const bottomPerc =
    (stageRect.height - (y + logo.offsetHeight)) / stageRect.height * 100;

  logo.style.left = leftPerc + '%';
  logo.style.bottom = bottomPerc + '%';
  logo.style.transform = 'translateX(-50%)';
});

document.addEventListener('mouseup', () => {
  if (dragging) {
    dragging = false;
    logo.classList.remove('dragging');
  }
});

['dragenter', 'dragover'].forEach(evtName => {
  umbrellaStage.addEventListener(evtName, (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    umbrellaStage.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach(evtName => {
  umbrellaStage.addEventListener(evtName, (e) => {
    e.preventDefault();
    umbrellaStage.classList.remove('drag-over');
  });
});

umbrellaStage.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files[0];
  handleFile(file);
});
