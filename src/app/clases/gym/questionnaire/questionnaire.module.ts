import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { BodyFigureComponent } from './body-figure.component';
import { QuestionnairePage } from './questionnaire.page';

const routes: Routes = [
  {
    path: '',
    component: QuestionnairePage,
    title: 'Fuerza Pro | Cuestionario',
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  declarations: [QuestionnairePage, BodyFigureComponent],
})
export class QuestionnairePageModule {}
