from pysat.solvers import Glucose4


# PASSO 1: CRIACAO E MAPEAMENTO DOS 729 SIMBOLOS PROPOSICIONAIS

mapping_to_int = {}
mapping_from_int = {}
counter_mapping = 1

for quadrant_i in [1, 2, 3]:
    for quadrant_j in [1, 2, 3]:
        for matrix_i in [1, 2, 3]:
            for matrix_j in [1, 2, 3]:
                for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

                    proposition = f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"

                    mapping_to_int[proposition] = counter_mapping
                    mapping_from_int[counter_mapping] = proposition

                    counter_mapping += 1

formula = []


# PASSO 2: RESTRICOES DAS CELULAS

for quadrant_i in [1, 2, 3]:
    for quadrant_j in [1, 2, 3]:
        for matrix_i in [1, 2, 3]:
            for matrix_j in [1, 2, 3]:
                for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:
                    for different_value in range(value + 1, 10):

                        literal_1 = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]
                        literal_2 = mapping_to_int[f"{different_value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

                        formula.append([-literal_1, -literal_2])



for quadrant_i in [1, 2, 3]:
    for quadrant_j in [1, 2, 3]:
        for matrix_i in [1, 2, 3]:
            for matrix_j in [1, 2, 3]:

                clause = []

                for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

                    proposition = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

                    clause.append(proposition)

                formula.append(clause)


# PASSO 3: RESTRICOES DOS QUADRANTES 3x3

for quadrant_i in [1, 2, 3]:
    for quadrant_j in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            positions = []

            for matrix_i in [1, 2, 3]:
                for matrix_j in [1, 2, 3]:

                    positions.append((matrix_i, matrix_j))

            for idx_1 in range(len(positions)):
                for idx_2 in range(idx_1 + 1, len(positions)):

                    m_i1, m_j1 = positions[idx_1]
                    m_i2, m_j2 = positions[idx_2]

                    literal_1 = mapping_to_int[f"{value}_{m_i1}_{m_j1}_{quadrant_i}_{quadrant_j}"]
                    literal_2 = mapping_to_int[f"{value}_{m_i2}_{m_j2}_{quadrant_i}_{quadrant_j}"]

                    formula.append([-literal_1, -literal_2])


for quadrant_i in [1, 2, 3]:
    for quadrant_j in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            clause = []

            for matrix_i in [1, 2, 3]:
                for matrix_j in [1, 2, 3]:

                    proposition = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

                    clause.append(proposition)

            formula.append(clause)


# PASSO 4: RESTRICOES DAS LINHAS GLOBAIS

for quadrant_i in [1, 2, 3]:
    for matrix_i in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            cols = []

            for quadrant_j in [1, 2, 3]:
                for matrix_j in [1, 2, 3]:

                    cols.append((quadrant_j, matrix_j))

            for idx_1 in range(len(cols)):
                for idx_2 in range(idx_1 + 1, len(cols)):

                    q_j1, m_j1 = cols[idx_1]
                    q_j2, m_j2 = cols[idx_2]

                    literal_1 = mapping_to_int[f"{value}_{matrix_i}_{m_j1}_{quadrant_i}_{q_j1}"]
                    literal_2 = mapping_to_int[f"{value}_{matrix_i}_{m_j2}_{quadrant_i}_{q_j2}"]

                    formula.append([-literal_1, -literal_2])

for quadrant_i in [1, 2, 3]:
    for matrix_i in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            clause = []

            for quadrant_j in [1, 2, 3]:
                for matrix_j in [1, 2, 3]:

                    proposition = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

                    clause.append(proposition)

            formula.append(clause)


# PASSO 5: RESTRICOES DAS COLUNAS GLOBAIS

for quadrant_j in [1, 2, 3]:
    for matrix_j in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            rows = []

            for quadrant_i in [1, 2, 3]:
                for matrix_i in [1, 2, 3]:

                    rows.append((quadrant_i, matrix_i))

            for idx_1 in range(len(rows)):
                for idx_2 in range(idx_1 + 1, len(rows)):

                    q_i1, m_i1 = rows[idx_1]
                    q_i2, m_i2 = rows[idx_2]

                    literal_1 = mapping_to_int[f"{value}_{m_i1}_{matrix_j}_{q_i1}_{quadrant_j}"]
                    literal_2 = mapping_to_int[f"{value}_{m_i2}_{matrix_j}_{q_i2}_{quadrant_j}"]

                    formula.append([-literal_1, -literal_2])


for quadrant_j in [1, 2, 3]:
    for matrix_j in [1, 2, 3]:
        for value in [1, 2, 3, 4, 5, 6, 7, 8, 9]:

            clause = []

            for quadrant_i in [1, 2, 3]:
                for matrix_i in [1, 2, 3]:

                    proposition = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

                    clause.append(proposition)

            formula.append(clause)


print("Total de clausulas das regras:", len(formula))


# PASSO 6: INSERINDO AS PISTAS DO SUDOKU

sudoku = [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
]

for row in range(9):
    for col in range(9):

        value = sudoku[row][col]

        if value != 0:

            quadrant_i = (row // 3) + 1
            matrix_i = (row % 3) + 1

            quadrant_j = (col // 3) + 1
            matrix_j = (col % 3) + 1

            literal = mapping_to_int[f"{value}_{matrix_i}_{matrix_j}_{quadrant_i}_{quadrant_j}"]

            formula.append([literal])


# PASSO 7: SOLVER

solver = Glucose4(bootstrap_with=formula)

resultado = solver.solve()

print("Existe solucao?", resultado)

if resultado:

    modelo = solver.get_model()

    sudoku_resolvido = []

    for row in range(9):
        linha = []

        for col in range(9):
            linha.append(0)

        sudoku_resolvido.append(linha)

    for literal in modelo:

        if literal > 0:

            proposition = mapping_from_int[literal]

            partes = proposition.split("_")

            value = int(partes[0])
            matrix_i = int(partes[1])
            matrix_j = int(partes[2])
            quadrant_i = int(partes[3])
            quadrant_j = int(partes[4])

            row = (quadrant_i - 1) * 3 + (matrix_i - 1)
            col = (quadrant_j - 1) * 3 + (matrix_j - 1)

            sudoku_resolvido[row][col] = value

    print("\nSUDOKU RESOLVIDO:")

    for linha in sudoku_resolvido:
        print(linha)

    clausula_bloqueio = [-literal for literal in modelo if literal > 0]
    solver.add_clause(clausula_bloqueio)
    print("Possui segunda solucao?", solver.solve())

else:
    print("O Sudoku nao possui solucao.")

solver.delete()
