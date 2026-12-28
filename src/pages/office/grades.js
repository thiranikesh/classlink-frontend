export const GRADES = Array.from({ length: 13 }, (_, index) => String(index + 1))

/** The chosen classes that belong to the chosen grade. Others were picked before the grade was changed. */
export const classesOfGrade = ({ classes, grade }) => classes.filter((item) => String(item.grade) === grade)
