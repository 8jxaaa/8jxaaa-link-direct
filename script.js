(function () {
  var navLinks = document.querySelectorAll(".nav-link");
  var tabContents = document.querySelectorAll(".tab-content");
  var tabDropdown = document.getElementById("tabDropdown");
  var searchBox = document.getElementById("searchBox");
  var errorDialog = document.getElementById("websiteError");
  var errorTitle = document.getElementById("websiteErrorTitle");
  var errorMessage = document.getElementById("websiteErrorMessage");
  var errorSource = document.getElementById("websiteErrorSource");
  var errorClose = document.getElementById("websiteErrorClose");
  var errorOk = document.getElementById("websiteErrorOk");
  var errorReload = document.getElementById("websiteErrorReload");
  var fileArchiveList = document.getElementById("fileArchiveList");
  var fileArchivePath = document.getElementById("fileArchivePath");
  var fileArchiveStatus = document.getElementById("fileArchiveStatus");
  var archivePath = [];

  var archiveTree = {
    name: "File Archive",
    type: "folder",
    children: [
      {
        name: "sample-folder",
        type: "folder",
        modified: "2026-06-04",
        children: [
          {
            name: "112.txt",
            type: "file",
            size: "139 B",
            modified: "2026-06-04",
            fileType: "txt",
            url: "111"
          }
        ]
      }
    ]
  };

  var archiveTypeLabels = {
    folder: "Folder",
    txt: "Text Document",
    pdf: "PDF Document",
    doc: "Word Document",
    docx: "Word Document",
    xls: "Spreadsheet",
    xlsx: "Spreadsheet",
    ppt: "Presentation",
    pptx: "Presentation",
    zip: "Compressed Archive",
    rar: "Compressed Archive",
    "7z": "Compressed Archive",
    png: "Image File",
    jpg: "Image File",
    jpeg: "Image File",
    gif: "Image File",
    webp: "Image File",
    mp3: "Audio File",
    wav: "Audio File",
    mp4: "Video File",
    mov: "Video File",
    html: "Web Page",
    css: "Stylesheet",
    js: "Script File",
    json: "Data File",
    exe: "Application",
    default: "File"
  };

  function isLocalUrl(url) {
    if (!url) {
      return true;
    }

    try {
      var parsed = new URL(url, window.location.href);

      if (window.location.protocol === "file:") {
        return parsed.protocol === "file:";
      }

      return parsed.origin === window.location.origin;
    } catch (error) {
      return true;
    }
  }

  function showWebsiteError(title, message, source) {
    if (!errorDialog) {
      return;
    }

    errorTitle.textContent = title || "Website Error";
    errorMessage.textContent = message || "A website error happened.";
    errorSource.textContent = source || "";
    errorDialog.classList.remove("hidden");

    if (errorClose) {
      errorClose.focus();
    }
  }

  function closeWebsiteError() {
    if (errorDialog) {
      errorDialog.classList.add("hidden");
    }
  }

  window.showWebsiteError = showWebsiteError;

  function getFileExtension(name) {
    var parts = String(name || "").toLowerCase().split(".");

    if (parts.length < 2) {
      return "default";
    }

    return parts.pop();
  }

  function getArchiveKind(item) {
    if (item.type === "folder" || item.type === "parent") {
      return "folder";
    }

    return String(item.fileType || getFileExtension(item.name)).toLowerCase();
  }

  function getArchiveFolder() {
    var folder = archiveTree;

    archivePath.forEach(function (folderName) {
      var nextFolder = folder.children.find(function (item) {
        return item.type === "folder" && item.name === folderName;
      });

      if (nextFolder) {
        folder = nextFolder;
      }
    });

    return folder;
  }

  function getArchivePathText() {
    if (!archivePath.length) {
      return "/";
    }

    return "/" + archivePath.join("/") + "/";
  }

  function downloadArchiveFile(file) {
    var link = document.createElement("a");
    link.download = file.downloadName || file.name;

    if (file.url) {
      link.href = file.url;
    } else if (typeof file.content === "string") {
      link.href = URL.createObjectURL(new Blob([file.content], { type: file.mimeType || "text/plain" }));
    } else {
      showWebsiteError("File Archive Error", "This file does not have a download source yet.", file.name);
      return;
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (link.href.indexOf("blob:") === 0) {
      URL.revokeObjectURL(link.href);
    }
  }

  function selectArchiveRow(row) {
    var rows = fileArchiveList.querySelectorAll(".file-app-row");

    rows.forEach(function (item) {
      item.classList.toggle("is-selected", item === row);
    });
  }

  function openArchiveFolder(folder) {
    archivePath.push(folder.name);
    renderFileArchive();
  }

  function openArchiveParent() {
    archivePath.pop();
    renderFileArchive();
  }

  function makeArchiveCell(className, text) {
    var cell = document.createElement("span");
    cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function renderArchiveRow(item) {
    var row = document.createElement("div");
    var kind = getArchiveKind(item);
    var typeLabel = archiveTypeLabels[kind] || archiveTypeLabels.default;
    var icon = document.createElement("span");
    var nameCell = document.createElement("span");
    var actionCell = document.createElement("span");

    row.className = "file-app-row is-" + (item.type === "parent" ? "folder" : item.type);
    row.tabIndex = 0;
    row.setAttribute("role", "button");

    icon.className = "file-icon file-icon-" + (kind === "folder" ? "folder" : "document") + " file-kind-" + kind;
    icon.textContent = kind === "folder" ? "DIR" : kind.toUpperCase().slice(0, 3);

    nameCell.className = "file-app-name";
    nameCell.appendChild(icon);
    nameCell.appendChild(document.createTextNode(item.name));

    if (item.type === "file") {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "file-download";
      button.textContent = "Download";
      button.addEventListener("click", function (event) {
        event.stopPropagation();
        downloadArchiveFile(item);
      });
      actionCell.appendChild(button);
    } else {
      actionCell.textContent = item.type === "parent" ? "Back" : "Open";
    }

    row.appendChild(nameCell);
    row.appendChild(makeArchiveCell("file-app-type", typeLabel));
    row.appendChild(makeArchiveCell("file-app-size", item.type === "folder" || item.type === "parent" ? "-" : (item.size || "-")));
    row.appendChild(makeArchiveCell("file-app-modified", item.modified || "-"));
    row.appendChild(actionCell);

    row.addEventListener("click", function () {
      selectArchiveRow(row);
    });

    row.addEventListener("dblclick", function () {
      if (item.type === "parent") {
        openArchiveParent();
      } else if (item.type === "folder") {
        openArchiveFolder(item);
      } else if (item.type === "file") {
        downloadArchiveFile(item);
      }
    });

    row.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        row.dispatchEvent(new MouseEvent("dblclick"));
      }
    });

    return row;
  }

  function renderFileArchive() {
    if (!fileArchiveList) {
      return;
    }

    var folder = getArchiveFolder();
    var entries = folder.children || [];

    fileArchiveList.textContent = "";

    if (fileArchivePath) {
      fileArchivePath.textContent = getArchivePathText();
    }

    if (archivePath.length) {
      fileArchiveList.appendChild(renderArchiveRow({
        name: "..",
        type: "parent"
      }));
    }

    entries.forEach(function (item) {
      fileArchiveList.appendChild(renderArchiveRow(item));
    });

    if (fileArchiveStatus) {
      fileArchiveStatus.textContent = entries.length + " object(s)";
    }
  }

  function showTab(tabId) {
    var target = document.getElementById(tabId);

    if (!target) {
      showWebsiteError("Website Navigation Error", "The requested website section could not be found.", "tab: " + tabId);
      return;
    }

    tabContents.forEach(function (section) {
      section.classList.add("hidden");
    });

    target.classList.remove("hidden");

    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.dataset.tab === tabId);
    });

    if (tabDropdown) {
      tabDropdown.value = tabId;
    }

    if (tabId === "file-archive") {
      renderFileArchive();
    }
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      showTab(link.dataset.tab);
    });
  });

  if (tabDropdown) {
    tabDropdown.addEventListener("change", function () {
      showTab(tabDropdown.value);
    });
  }

  if (searchBox) {
    searchBox.addEventListener("input", function () {
      var query = searchBox.value.trim().toLowerCase();
      var resources = document.querySelectorAll(".resource-list li");

      resources.forEach(function (item) {
        item.classList.toggle("is-hidden", query && item.textContent.toLowerCase().indexOf(query) === -1);
      });
    });
  }

  renderFileArchive();

  if (errorClose) {
    errorClose.addEventListener("click", closeWebsiteError);
  }

  if (errorOk) {
    errorOk.addEventListener("click", closeWebsiteError);
  }

  if (errorReload) {
    errorReload.addEventListener("click", function () {
      window.location.reload();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeWebsiteError();
    }
  });

  window.addEventListener("error", function (event) {
    var target = event.target;

    if (target && target !== window) {
      var tag = target.tagName ? target.tagName.toLowerCase() : "";
      var source = target.currentSrc || target.src || target.href || "";

      if ((tag === "img" || tag === "script" || tag === "link") && isLocalUrl(source)) {
        showWebsiteError("Website Asset Error", "A local website file failed to load.", source);
      }

      return;
    }

    if (isLocalUrl(event.filename)) {
      showWebsiteError("Website Script Error", event.message || "A script error happened on this page.", event.filename || "script.js");
    }
  }, true);

  window.addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    var message = reason && reason.message ? reason.message : String(reason || "Promise rejected.");

    showWebsiteError("Website Script Error", message, "unhandled promise");
  });
})();
