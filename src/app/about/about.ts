import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideMail } from '@lucide/angular';

@Component({
  selector: 'app-about',
  imports: [RouterLink, LucideArrowRight, LucideMail],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {}
