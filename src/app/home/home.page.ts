import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonIcon,
  IonList,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonSelect,
  IonSelectOption,
  IonBadge,
  ToastController,
  IonModal,
  IonButtons,
  IonSegment,
  IonSegmentButton,
  IonSearchbar,
} from "@ionic/angular/standalone";
import { addIcons } from "ionicons";
import {
  rocketOutline,
  trashOutline,
  checkmarkCircle,
  ellipseOutline,
  createOutline,
  closeOutline,
  checkmarkOutline,
  searchOutline,
} from "ionicons/icons";

@Component({
  selector: "app-home",
  templateUrl: "home.page.html",
  styleUrls: ["home.page.scss"],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonIcon,
    IonList,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonSelect,
    IonSelectOption,
    IonBadge,
    IonModal,
    IonButtons,
    IonSegment,
    IonSegmentButton,
    IonSearchbar,
  ],
})
export class HomePage implements OnInit {
  newTask: string = "";

  newPriority: string | null = null;
  newUrgency: string | null = null;

  tasks: {
    name: string;
    isCompleted: boolean;
    priority: string;
    urgency: string;
  }[] = [];

  // MODIFICATION 1: Zidna 'urgent' f Type
  filterType: "all" | "pending" | "done" | "urgent" = "all";

  isSearchOpen: boolean = false;
  searchQuery: string = "";

  isModalOpen = false;
  editData = { name: "", priority: "", urgency: "", index: -1 };

  constructor(private toastCtrl: ToastController) {
    addIcons({
      rocketOutline,
      trashOutline,
      checkmarkCircle,
      ellipseOutline,
      createOutline,
      closeOutline,
      checkmarkOutline,
      searchOutline,
    });
  }

  ngOnInit() {
    this.loadTasks();
  }

  get filteredTasks() {
    let result = this.tasks;

    // MODIFICATION 2: Logic dyal Filtrage
    if (this.filterType === "pending") {
      result = result.filter((t) => !t.isCompleted);
    } else if (this.filterType === "done") {
      result = result.filter((t) => t.isCompleted);
    } else if (this.filterType === "urgent") {
      // Urgent = SOS + Mazal ma tsala
      result = result.filter((t) => t.urgency === "sos" && !t.isCompleted);
    }

    if (this.searchQuery.trim().length > 0) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter((t) => t.name.toLowerCase().includes(query));
    }
    return result;
  }

  async addTask() {
    if (this.newTask.trim().length === 0) return;

    if (!this.newPriority) {
      this.showToast("⚠️ Oups! Il faut choisir la Priorité.", "warning");
      return;
    }

    if (!this.newUrgency) {
      this.showToast("⚠️ Oups! Il faut choisir l'Urgence.", "warning");
      return;
    }

    const exists = this.tasks.some(
      (t) => t.name.toLowerCase() === this.newTask.toLowerCase(),
    );
    if (exists) {
      this.showToast("⚠️ Cette mission existe déjà!", "warning");
      return;
    }

    this.tasks = [
      ...this.tasks,
      {
        name: this.newTask,
        isCompleted: false,
        priority: this.newPriority,
        urgency: this.newUrgency,
      },
    ];

    this.newTask = "";
    this.newPriority = null;
    this.newUrgency = null;
    this.saveTasks();
  }

  openEditModal(task: any) {
    const index = this.tasks.indexOf(task);
    this.editData = {
      name: task.name,
      priority: task.priority,
      urgency: task.urgency || "chill",
      index: index,
    };
    this.isModalOpen = true;
  }

  saveEdit() {
    const newName = this.editData.name.trim();
    const currentIndex = this.editData.index;

    if (newName.length > 0) {
      const exists = this.tasks.some(
        (t, i) =>
          t.name.toLowerCase() === newName.toLowerCase() && i !== currentIndex,
      );
      if (exists) {
        this.showToast("⚠️ Doublon détecté!", "warning");
        return;
      }

      this.tasks[currentIndex].name = newName;
      this.tasks[currentIndex].priority = this.editData.priority;
      this.tasks[currentIndex].urgency = this.editData.urgency;

      this.saveTasks();
      this.isModalOpen = false;
    }
  }

  deleteTask(task: any) {
    this.tasks = this.tasks.filter((t) => t !== task);
    this.saveTasks();
  }
  toggleTask(task: any) {
    task.isCompleted = !task.isCompleted;
    this.saveTasks();
  }

  saveTasks() {
    localStorage.setItem("my_todo_tasks", JSON.stringify(this.tasks));
  }
  loadTasks() {
    const savedTasks = localStorage.getItem("my_todo_tasks");
    if (savedTasks) this.tasks = JSON.parse(savedTasks);
  }
  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      color,
      position: "bottom",
    });
    t.present();
  }

  getPriorityColor(p: string) {
    return p === "high" ? "danger" : p === "medium" ? "warning" : "success";
  }

  getUrgencyColor(u: string) {
    if (u === "sos") return "danger";
    if (u === "asap") return "warning";
    return "tertiary";
  }
}
