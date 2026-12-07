import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class AboutComponent {
  pilares = [
    {
      titulo: 'Genética Seleccionada',
      descripcion: 'Mantenemos planteles reproductores separados por raza (Brahma, Silkie, Ponedoras) para garantizar pureza, vigor y estándar racial.',
      icono: 'bi-award-fill'
    },
    {
      titulo: 'Bienestar y Espacio',
      descripcion: 'Nuestras aves crecen en corrales amplios, ventilados, con acceso a pastoreo controlado y alimentación balanceada por etapa.',
      icono: 'bi-tree-fill'
    },
    {
      titulo: 'Incubación Controlada',
      descripcion: 'Seleccionamos huevos fértiles frescos, almacenados a temperatura óptima y con alta tasa de eclosión comprobada.',
      icono: 'bi-thermometer-sun'
    },
    {
      titulo: 'Bioseguridad Activa',
      descripcion: 'Protocolos estrictos de limpieza, desinfección y calendario sanitario al día en polluelos y aves adultas.',
      icono: 'bi-shield-fill-check'
    }
  ];

  preguntasFrecuentes = [
    {
      id: 'faq1',
      pregunta: '¿Cómo se entregan las gallinas y polluelos?',
      respuesta: 'Las entregas se realizan en cajas transportadoras ventiladas y acondicionadas. Coordinamos recojo en granja o envíos seguros según la distancia y cantidad de ejemplares.'
    },
    {
      id: 'faq2',
      pregunta: '¿Qué garantía tienen los huevos fértiles?',
      respuesta: 'Recolectamos los huevos diariamente de planteles con proporción óptima de gallos y gallinas. Todos tienen menos de 5 días de postura al momento del despacho para maximizar la fertilidad.'
    },
    {
      id: 'faq3',
      pregunta: '¿Los polluelos se entregan vacunados?',
      respuesta: 'Sí, los polluelos salen con su esquema inicial de vacunación según su edad en semanas, además de una guía básica de temperatura y alimentación para sus primeros días.'
    },
    {
      id: 'faq4',
      pregunta: '¿Brindan asesoría si es mi primera vez criando Brahma o Silkie?',
      respuesta: 'Por supuesto. Te orientamos sobre el tipo de alimento adecuado, espacio necesario en el gallinero y cuidados especiales del plumaje (especialmente en las patas de Brahma y el copete de Silkie).'
    }
  ];
}