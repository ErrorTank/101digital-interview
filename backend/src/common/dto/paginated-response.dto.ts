import { ApiProperty } from '@nestjs/swagger';

export class PagingDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  pageSize: number;

  @ApiProperty({ example: 100 })
  total: number;
}

export class PaginatedResponseDto<T> {
  data: T[];
  paging: PagingDto;
}
