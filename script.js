// ==========================================
// 1. SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://fleaffbordinvekmxzhd.supabase.co";
const SUPABASE_KEY = "sb_publishable_VuSZG0dAd2P1lUo3n-s8Jw_G1WgjUM0";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const BUCKET = "flower-photos";


// ==========================================
// 2. FLOWER COLLECTION
// ==========================================

const flowers = [
  {
    name: "Peony",
    symbol: "🌸",
    description: "You carry a beautiful warmth that makes the world feel a little softer.",
    meaning: "Affection, prosperity, and beautiful wishes."
  },
  {
    name: "Tulip",
    symbol: "🌷",
    description: "You have a lovely way of finding beauty in the simplest things.",
    meaning: "Perfect love, elegance, and new beginnings."
  },
  {
    name: "Daisy",
    symbol: "🌼",
    description: "You bring a refreshing kind of joy wherever life takes you.",
    meaning: "Innocence, cheerfulness, and purity."
  },
  {
    name: "Rose",
    symbol: "🌹",
    description: "There is a lovely depth to the way you express affection.",
    meaning: "Love, beauty, and devotion."
  },
  {
    name: "Lily",
    symbol: "🤍",
    description: "You possess a graceful spirit and lovely intentions.",
    meaning: "Purity, grace, and renewal."
  },
  {
    name: "Sunflower",
    symbol: "🌻",
    description: "You have a radiant presence that brightens ordinary days.",
    meaning: "Adoration, happiness, and loyalty."
  },
  {
    name: "Lavender",
    symbol: "💜",
    description: "You have a delicate charm and a thoughtful way of looking at life.",
    meaning: "Devotion, grace, and serenity."
  },
  {
    name: "Hydrangea",
    symbol: "💐",
    description: "You hold many beautiful thoughts and feelings within yourself.",
    meaning: "Gratitude, understanding, and heartfelt emotion."
  },
  {
    name: "Orchid",
    symbol: "🪻",
    description: "You have a distinctive charm and natural elegance.",
    meaning: "Admiration, refinement, and beauty."
  },
  {
    name: "Camellia",
    symbol: "🌺",
    description: "You have a timeless kind of beauty worth appreciating.",
    meaning: "Admiration, affection, and perfection."
  }
];

let lastFlowerIndex = -1;


// ==========================================
// 3. ELEMENTS
// ==========================================

const visitorPage = document.getElementById("visitorPage");
const adminPage = document.getElementById("adminPage");

const opening = document.getElementById("opening");
const modal = document.getElementById("flowerModal");
const gallery = document.getElementById("peopleSection");

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const personForm = document.getElementById("personForm");
const personName = document.getElementById("personName");
const personPhoto = document.getElementById("personPhoto");

let editingPerson = null;
let oldPhotoPath = null;
let selectedPreviewURL = null;


// ==========================================
// 4. PAGE NAVIGATION
// ==========================================

function checkPage() {
  const isAdmin = window.location.hash === "#admin";

  visitorPage.classList.toggle("hidden", isAdmin);
  adminPage.classList.toggle("hidden", !isAdmin);

  if (isAdmin) {
    checkAdminSession();
  }
}

window.addEventListener("hashchange", checkPage);

checkPage();


// ==========================================
// 5. RANDOM FLOWER
// ==========================================

function getRandomFlower() {
  let index;

  do {
    index = Math.floor(Math.random() * flowers.length);
  } while (
    flowers.length > 1 &&
    index === lastFlowerIndex
  );

  lastFlowerIndex = index;

  return flowers[index];
}

function showFlower() {
  const flower = getRandomFlower();

  document.getElementById("flowerIllustration").textContent =
    flower.symbol;

  document.getElementById("flowerName").textContent =
    flower.name;

  document.getElementById("flowerDescription").textContent =
    flower.description;

  document.getElementById("flowerMeaning").textContent =
    flower.meaning;

  modal.classList.remove("hidden");
}

document.getElementById("openButton")
  .addEventListener("click", showFlower);


// ==========================================
// 6. CLOSE POPUP AND SHOW GALLERY
// ==========================================

document.getElementById("okayButton")
  .addEventListener("click", async () => {

    modal.classList.add("hidden");
    opening.classList.add("hidden");
    gallery.classList.remove("hidden");

    await loadPublicGallery();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  });

document.getElementById("closeModal")
  .addEventListener("click", () => {
    modal.classList.add("hidden");
  });


// ==========================================
// 7. LOAD PUBLIC GALLERY
// ==========================================

async function loadPublicGallery() {
  const grid = document.getElementById("peopleGrid");

  grid.innerHTML = "<p>Loading photos...</p>";

  const { data, error } = await db
    .from("people")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    grid.textContent = "Unable to load the collection.";
    console.error(error);
    return;
  }

  grid.innerHTML = "";

  if (!data || data.length === 0) {
    grid.textContent = "No photos have been added yet.";
    return;
  }

  data.forEach(person => {

    const card = document.createElement("article");
    card.className = "person-card";

    const image = document.createElement("img");
    image.src = person.photo_url;
    image.alt = person.name;
    image.loading = "lazy";

    const name = document.createElement("h3");
    name.className = "person-name";
    name.textContent = person.name;

    const download = document.createElement("button");
    download.className = "download-button";
    download.textContent = "↓ DOWNLOAD";

    download.addEventListener("click", () => {
      downloadPhoto(person.photo_url, person.name);
    });

    card.append(image, name, download);
    grid.appendChild(card);

  });
}


// ==========================================
// 8. DOWNLOAD PHOTO
// ==========================================

async function downloadPhoto(url, name) {
  if (!url) {
    alert("Foto tidak ditemukan.");
    return;
  }

  const filename = (name || "new-year-photo")
    .replace(/[\\/:*?"<>|]/g, "_") + ".jpg";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Download failed: " + response.status);
    }

    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = filename;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(imageUrl);
    }, 10000);

  } catch (error) {
    console.error("Download error:", error);

    // Fallback: buka foto langsung
    window.open(url, "_blank", "noopener");
    
    alert(
      "Download otomatis tidak didukung browser ini. " +
      "Tekan dan tahan foto yang terbuka, lalu pilih Download image atau Simpan gambar."
    );
  }
}

// ==========================================
// 9. ADMIN LOGIN
// ==========================================

document.getElementById("loginForm")
  .addEventListener("submit", async event => {

    event.preventDefault();

    const email = document.getElementById("adminEmail").value;
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("loginMessage");

    message.textContent = "Signing in...";

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      
      return;
    }

    message.textContent = "";

    await checkAdminSession();

  });


// ==========================================
// 10. CHECK ADMIN SESSION
// ==========================================

async function checkAdminSession() {

  const { data } = await db.auth.getSession();

  const loggedIn = !!data.session;

  loginSection.classList.toggle("hidden", loggedIn);
  dashboardSection.classList.toggle("hidden", !loggedIn);

  document.getElementById("logoutButton")
    .classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    loadAdminPeople();
  }
}


// ==========================================
// 11. LOGOUT
// ==========================================

document.getElementById("logoutButton")
  .addEventListener("click", async () => {

    await db.auth.signOut();
    checkAdminSession();

  });


// ==========================================
// 12. PHOTO PREVIEW
// ==========================================

personPhoto.addEventListener("change", () => {

  const file = personPhoto.files[0];

  if (!file) return;

  if (selectedPreviewURL) {
    URL.revokeObjectURL(selectedPreviewURL);
  }

  selectedPreviewURL = URL.createObjectURL(file);

  document.getElementById("photoPreview").src =
    selectedPreviewURL;

  document.getElementById("previewContainer")
    .classList.remove("hidden");

});


// ==========================================
// 13. SAVE PERSON
// ==========================================

personForm.addEventListener("submit", async event => {

  event.preventDefault();

  const name = personName.value.trim();
  const file = personPhoto.files[0];

  const saveButton = document.getElementById("saveButton");
  const message = document.getElementById("saveMessage");

  if (!name) return;

  if (!editingPerson && !file) {
    message.textContent = "Please choose a photo.";
    return;
  }

  if (file && !file.type.startsWith("image/")) {
    message.textContent = "Please upload an image file.";
    return;
  }

  if (file && file.size > 8 * 1024 * 1024) {
    message.textContent = "Maximum photo size is 8 MB.";
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";
  message.textContent = "";

  let photoURL = editingPerson?.photo_url || "";
  let storagePath = oldPhotoPath || "";

  try {

    // Upload a new photo if selected
    if (file) {

      const extension = file.name.split(".").pop().toLowerCase();

      storagePath =
        `${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await db.storage
        .from(BUCKET)
        .upload(storagePath, file, {
          cacheControl: "3600",
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = db.storage
        .from(BUCKET)
        .getPublicUrl(storagePath);

      photoURL = publicData.publicUrl;

    }


    if (editingPerson) {

      const { error } = await db
        .from("people")
        .update({
          name,
          photo_url: photoURL,
          storage_path: storagePath
        })
        .eq("id", editingPerson.id);

      if (error) throw error;

      // Remove old photo only after successful update
      if (file && oldPhotoPath) {
        await db.storage
          .from(BUCKET)
          .remove([oldPhotoPath]);
      }

    } else {

      const { error } = await db
        .from("people")
        .insert({
          name,
          photo_url: photoURL,
          storage_path: storagePath
        });

      if (error) {
        await db.storage.from(BUCKET).remove([storagePath]);
        throw error;
      }

    }

    message.textContent = "Successfully saved! ♡";

    resetForm();
    await loadAdminPeople();

  } catch (error) {

    console.error(error);
    message.textContent = error.message || "Something went wrong.";

  } finally {

    saveButton.disabled = false;
    saveButton.textContent = editingPerson ? "Update Person" : "Add Person";

  }

});


// ==========================================
// 14. LOAD ADMIN COLLECTION
// ==========================================

async function loadAdminPeople() {

  const list = document.getElementById("adminPeopleList");

  list.textContent = "Loading...";

  const { data, error } = await db
    .from("people")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    list.textContent = "Unable to load people.";
    return;
  }

  list.innerHTML = "";

  document.getElementById("peopleCount").textContent =
    `${data.length} people`;

  if (data.length === 0) {
    list.textContent = "Your collection is still empty.";
    return;
  }

  data.forEach(person => {

    const row = document.createElement("div");
    row.className = "admin-person";

    const image = document.createElement("img");
    image.src = person.photo_url;
    image.alt = person.name;

    const name = document.createElement("strong");
    name.textContent = person.name;

    const edit = document.createElement("button");
    edit.textContent = "EDIT";

    edit.addEventListener("click", () => {
      editPerson(person);
    });

    const remove = document.createElement("button");
    remove.textContent = "DELETE";

    remove.addEventListener("click", () => {
      deletePerson(person);
    });

    row.append(image, name, edit, remove);
    list.appendChild(row);

  });

}


// ==========================================
// 15. EDIT PERSON
// ==========================================

function editPerson(person) {

  editingPerson = person;
  oldPhotoPath = person.storage_path;

  personName.value = person.name;

  personPhoto.required = false;

  document.getElementById("formTitle").textContent =
    "Edit person";

  document.getElementById("saveButton").textContent =
    "Update Person";

  document.getElementById("cancelEdit")
    .classList.remove("hidden");

  document.getElementById("photoPreview").src =
    person.photo_url;

  document.getElementById("previewContainer")
    .classList.remove("hidden");

  document.getElementById("saveMessage").textContent = "";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


// ==========================================
// 16. DELETE PERSON
// ==========================================

async function deletePerson(person) {

  const confirmed = confirm(
    `Delete ${person.name} from the collection?`
  );

  if (!confirmed) return;

  const { error } = await db
    .from("people")
    .delete()
    .eq("id", person.id);

  if (error) {
    alert("Unable to delete this person.");
    return;
  }

  if (person.storage_path) {
    const { error: storageError } = await db.storage
      .from(BUCKET)
      .remove([person.storage_path]);

    if (storageError) console.error(storageError);
  }

  resetForm();
  await loadAdminPeople();

}


// ==========================================
// 17. RESET FORM
// ==========================================

function resetForm() {

  personForm.reset();

  editingPerson = null;
  oldPhotoPath = null;

  personPhoto.required = true;

  if (selectedPreviewURL) {
    URL.revokeObjectURL(selectedPreviewURL);
    selectedPreviewURL = null;
  }

  document.getElementById("formTitle").textContent =
    "Add a person";

  document.getElementById("saveButton").textContent =
    "Add Person";

  document.getElementById("previewContainer")
    .classList.add("hidden");

  document.getElementById("cancelEdit")
    .classList.add("hidden");

}

document.getElementById("cancelEdit")
  .addEventListener("click", resetForm);


// ==========================================
// 18. AUTH STATE
// ==========================================

db.auth.onAuthStateChange(() => {
  if (window.location.hash === "#admin") {
    checkAdminSession();
  }
});
