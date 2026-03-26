def char_count(gene):
    char = "ACGT"
    prefix_count = {c: gene.count(c) for c in char}
    return prefix_count


# def steadyGene(gene):
#     # Write your code here
#     char = "ACGT"
#     length = len(gene)
#     char_allowed = length/4
#     prefex_count = char_count(gene)
    
    
#     min_length = length
#     for i in range(length):
#         for j in range(i, length):
#             if (j - i + 1) >= min_length:
#                 continue
#             for c in char:
#                 inside = gene.count(c, i , j+1)
#                 outside = prefex_count.get(c)-inside
#                 if outside > char_allowed:
#                     break
#                 elif (j-i + 1) < min_length:
#                     min_length = j-i + 1
#     return min_length


def steadyGene(gene):
    char = "ACGT"
    length = len(gene)
    char_allowed = length // 4
    prefex_count = char_count(gene)
    if all(prefex_count.get(c) == char_allowed for c in char):
        return 0
    
    min_length = length
    
    for i in range(length):
        for j in range(i, length):
            if (j - i + 1) >= min_length:
                continue
            
            valid = True
            
            for c in char:
                inside = gene.count(c, i, j + 1)
                outside = prefex_count.get(c) - inside
                
                if outside > char_allowed:
                    valid = False
                    break

            if valid:
                min_length = j - i + 1
    
    return min_length


if __name__ == '__main__':
    gene = input()

    result = steadyGene(gene)

    print(result)