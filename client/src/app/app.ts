import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlantsService, Plant } from './services/plants';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html'
})
export class App implements OnInit {

  plants: Plant[] = [];
  totalCost = 0;

  // ------------------
  // Add Plant Popup
  // ------------------
  showAddForm = false;
  newPlant: Plant = {
    name: '',
    type: '',
    obtained: '',
    price: 0,
    water: 'Medium',
    notes: ''
  };

  // ------------------
  // Edit Plant Popup
  // ------------------
  showEditForm = false;
  editIndex: number | null = null;
  editPlant: Plant = {
    name: '',
    type: '',
    obtained: '',
    price: 0,
    water: 'Medium',
    notes: ''
  };

  constructor(
    private plantsService: PlantsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.plantsService.getPlants().subscribe({
      next: data => {
        this.plants = [...data];
        this.updateTotalCost();
        this.cdr.detectChanges();
      }
    });
  }

  // ------------------
  // Utility Functions
  // ------------------
  updateTotalCost() {
    this.totalCost = this.plants.reduce((sum, p) => sum + (p.price || 0), 0);
  }

  // ------------------
  // CRUD: Delete
  // ------------------
  deletePlant(index: number) {
    const plant = this.plants[index];
    if (!plant._id) {
      console.error('Cannot delete plant without _id');
      return;
    }
    
    this.plantsService.deletePlant(plant._id).subscribe({
      next: () => {
        console.log('Plant deleted from server');
        this.plants.splice(index, 1);
        this.updateTotalCost();
        this.cdr.detectChanges();
      },
      error: err => console.error('Delete failed:', err)
    });
  }

  // ------------------
  // Watering Logic
  // ------------------
  // Check if a plant is overdue
  // Check if plant is overdue
isOverdue(plant: Plant): boolean {
  if (!plant.waterN) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0); // ignore time
  console.log('Today:', today.toDateString());

  // Parse YYYY-MM-DD manually to avoid timezone issues
  const [year, month, day] = plant.waterN.split('-').map(Number);
  const nextWater = new Date(year, month - 1, day); // JS months are 0-indexed
  nextWater.setHours(0, 0, 0, 0);

  console.log(`Plant: ${plant.name}, waterN: ${plant.waterN}, nextWater: ${nextWater.toDateString()}`);

  return nextWater < today;
}


  // Water a plant and update dates
  waterPlant(index: number) {
    const plant = this.plants[index];
    if (!plant._id) {
      console.error('Cannot water plant without _id');
      return;
    }

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD

    plant.waterL = todayStr;

    let daysToAdd = 7; // Medium by default
    if (plant.water?.toLowerCase() === 'low') daysToAdd = 14;
    else if (plant.water?.toLowerCase() === 'high') daysToAdd = 1;

    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + daysToAdd);
    plant.waterN = nextDate.toISOString().split('T')[0]; // YYYY-MM-DD

    this.plantsService.waterPlant(plant._id, plant).subscribe({
      next: (updatedPlant) => {
        console.log('Plant watered on server:', updatedPlant);
        this.plants[index] = updatedPlant;
        this.cdr.detectChanges();
      },
      error: err => console.error('Water plant failed:', err)
    });
  }

  // ------------------
  // Add Plant
  // ------------------
  closeAddForm() {
    this.showAddForm = false;
  }

  addPlant() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const daysToAdd = this.newPlant.water?.toLowerCase() === 'low' ? 14 :
                      this.newPlant.water?.toLowerCase() === 'high' ? 1 : 7;
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + daysToAdd);
    const nextWaterStr = nextDate.toISOString().split('T')[0];

    const plantToAdd: Plant = {
      ...this.newPlant,
      waterL: todayStr,
      waterN: nextWaterStr
    };

    this.plantsService.createPlant(plantToAdd).subscribe({
      next: (createdPlant) => {
        console.log('Plant created on server:', createdPlant);
        this.plants.push(createdPlant);
        this.updateTotalCost();

        this.newPlant = {
          name: '',
          type: '',
          obtained: '',
          price: 0,
          water: 'Medium',
          notes: ''
        };
        this.showAddForm = false;
        this.cdr.detectChanges();
      },
      error: err => console.error('Add plant failed:', err)
    });
  }

  // ------------------
  // Edit Plant
  // ------------------
  openEditForm(i: number) {
    this.editIndex = i;
    this.editPlant = { ...this.plants[i] };
    this.showEditForm = true;
  }

  saveEdit() {
    if (this.editIndex !== null && this.editPlant._id) {
      this.plantsService.updatePlant(this.editPlant._id, this.editPlant).subscribe({
        next: (updatedPlant) => {
          console.log('Plant updated on server:', updatedPlant);
          this.plants[this.editIndex!] = updatedPlant;
          this.updateTotalCost();
          this.closeEditForm();
          this.cdr.detectChanges();
        },
        error: err => console.error('Update failed:', err)
      });
    } else {
      this.closeEditForm();
    }
  }

  closeEditForm() {
    this.showEditForm = false;
    this.editIndex = null;
  }
}
