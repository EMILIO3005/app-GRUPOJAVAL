/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('personas').insert([
    { id: 1, tipoDoc: 'DNI', numdoc: '71234501', apellidos: 'Quispe Mamani', nombres: 'Juan Carlos', genero: 'masculino', fechanac: '1990-04-12', tipoContrato: 'directo' },
    { id: 2, tipoDoc: 'DNI', numdoc: '71234502', apellidos: 'Flores Rojas', nombres: 'María Elena', genero: 'femenino', fechanac: '1992-08-25', tipoContrato: 'directo' },
    { id: 3, tipoDoc: 'DNI', numdoc: '71234503', apellidos: 'Mendoza Chávez', nombres: 'Luis Alberto', genero: 'masculino', fechanac: '1988-01-19', tipoContrato: 'tercero' },
    { id: 4, tipoDoc: 'DNI', numdoc: '71234504', apellidos: 'Torres Vargas', nombres: 'Ana Lucía', genero: 'femenino', fechanac: '1995-11-03', tipoContrato: 'directo' },
    { id: 5, tipoDoc: 'DNI', numdoc: '71234505', apellidos: 'Castillo Huamán', nombres: 'Pedro José', genero: 'masculino', fechanac: '1985-06-30', tipoContrato: 'directo' },
    { id: 6, tipoDoc: 'DNI', numdoc: '71234506', apellidos: 'Ramos Salazar', nombres: 'Carmen Rosa', genero: 'femenino', fechanac: '1991-09-14', tipoContrato: 'tercero' },
    { id: 7, tipoDoc: 'DNI', numdoc: '71234507', apellidos: 'Vásquez Cruz', nombres: 'Jorge Luis', genero: 'masculino', fechanac: '1993-02-28', tipoContrato: 'directo' },
    { id: 8, tipoDoc: 'DNI', numdoc: '71234508', apellidos: 'Paredes Díaz', nombres: 'Sofía Beatriz', genero: 'femenino', fechanac: '1996-07-11', tipoContrato: 'directo' },
    { id: 9, tipoDoc: 'DNI', numdoc: '71234509', apellidos: 'Fernández León', nombres: 'Miguel Ángel', genero: 'masculino', fechanac: '1989-12-05', tipoContrato: 'tercero' },
    { id: 10, tipoDoc: 'DNI', numdoc: '71234510', apellidos: 'Gutiérrez Peña', nombres: 'Valeria Nicol', genero: 'femenino', fechanac: '1997-03-22', tipoContrato: 'directo' },
    { id: 11, tipoDoc: 'DNI', numdoc: '71234511', apellidos: 'Sánchez Ruiz', nombres: 'Carlos Eduardo', genero: 'masculino', fechanac: '1987-10-09', tipoContrato: 'directo' },
    { id: 12, tipoDoc: 'DNI', numdoc: '71234512', apellidos: 'Morales Campos', nombres: 'Diana Carolina', genero: 'femenino', fechanac: '1994-05-17', tipoContrato: 'tercero' },
    { id: 13, tipoDoc: 'DNI', numdoc: '71234513', apellidos: 'Herrera Soto', nombres: 'Ricardo Alonso', genero: 'masculino', fechanac: '1990-08-01', tipoContrato: 'directo' },
    { id: 14, tipoDoc: 'DNI', numdoc: '71234514', apellidos: 'Jiménez Aguilar', nombres: 'Patricia Isabel', genero: 'femenino', fechanac: '1986-11-29', tipoContrato: 'directo' },
    { id: 15, tipoDoc: 'DNI', numdoc: '71234515', apellidos: 'Navarro Reyes', nombres: 'Fernando José', genero: 'masculino', fechanac: '1992-01-14', tipoContrato: 'tercero' },
    { id: 16, tipoDoc: 'DNI', numdoc: '71234516', apellidos: 'Romero Silva', nombres: 'Gabriela Fernanda', genero: 'femenino', fechanac: '1998-04-06', tipoContrato: 'directo' },
    { id: 17, tipoDoc: 'DNI', numdoc: '71234517', apellidos: 'Ortega Medina', nombres: 'Daniel Alejandro', genero: 'masculino', fechanac: '1991-07-23', tipoContrato: 'directo' },
    { id: 18, tipoDoc: 'DNI', numdoc: '71234518', apellidos: 'Delgado Castro', nombres: 'Lucía Milagros', genero: 'femenino', fechanac: '1993-09-30', tipoContrato: 'tercero' },
    { id: 19, tipoDoc: 'DNI', numdoc: '71234519', apellidos: 'Vega Espinoza', nombres: 'Roberto Carlos', genero: 'masculino', fechanac: '1984-03-15', tipoContrato: 'directo' },
    { id: 20, tipoDoc: 'DNI', numdoc: '71234520', apellidos: 'Cárdenas Núñez', nombres: 'Natalia Andrea', genero: 'femenino', fechanac: '1995-12-19', tipoContrato: 'directo' },
    { id: 21, tipoDoc: 'DNI', numdoc: '71234521', apellidos: 'Silva Mendoza', nombres: 'Andrés Felipe', genero: 'masculino', fechanac: '1989-05-08', tipoContrato: 'tercero' },
    { id: 22, tipoDoc: 'DNI', numdoc: '71234522', apellidos: 'Cabrera Ríos', nombres: 'Karla Paola', genero: 'femenino', fechanac: '1996-10-27', tipoContrato: 'directo' },
    { id: 23, tipoDoc: 'DNI', numdoc: '71234523', apellidos: 'Reyes Paredes', nombres: 'Héctor Manuel', genero: 'masculino', fechanac: '1988-02-11', tipoContrato: 'directo' },
    { id: 24, tipoDoc: 'DNI', numdoc: '71234524', apellidos: 'Campos Guzmán', nombres: 'Verónica Lizeth', genero: 'femenino', fechanac: '1990-06-04', tipoContrato: 'tercero' },
    { id: 25, tipoDoc: 'DNI', numdoc: '71234525', apellidos: 'Guerrero Ponce', nombres: 'Óscar David', genero: 'masculino', fechanac: '1994-08-16', tipoContrato: 'directo' },
    { id: 26, tipoDoc: 'DNI', numdoc: '71234526', apellidos: 'Lozano Vera', nombres: 'Claudia Ximena', genero: 'femenino', fechanac: '1991-11-21', tipoContrato: 'directo' },
    { id: 27, tipoDoc: 'DNI', numdoc: '71234527', apellidos: 'Pacheco Solís', nombres: 'Marco Antonio', genero: 'masculino', fechanac: '1987-04-29', tipoContrato: 'tercero' },
    { id: 28, tipoDoc: 'DNI', numdoc: '71234528', apellidos: 'Salinas Bravo', nombres: 'Estefanía Marisol', genero: 'femenino', fechanac: '1997-09-02', tipoContrato: 'directo' },
    { id: 29, tipoDoc: 'DNI', numdoc: '71234529', apellidos: 'Cornejo Tapia', nombres: 'Julio César', genero: 'masculino', fechanac: '1986-01-25', tipoContrato: 'directo' },
    { id: 30, tipoDoc: 'DNI', numdoc: '71234530', apellidos: 'Zúñiga Acosta', nombres: 'Andrea Celeste', genero: 'femenino', fechanac: '1995-07-13', tipoContrato: 'tercero' }
  ]);
};
